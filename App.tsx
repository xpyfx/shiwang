
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { User, ChevronUp, ChevronDown, Plus, X, Share2, List, Settings, RotateCcw, Trash2, Search, MapPin, ChevronRight, Edit3 } from 'lucide-react';
import { FurnitureType, PlacedItem, ViewState } from './types';
import { FURNITURE_CONFIG } from './constants';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [items, setItems] = useState<PlacedItem[]>([]);
  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [trayDragY, setTrayDragY] = useState(0); // 處理抽屜拖拉位移
  const [selectedItem, setSelectedItem] = useState<PlacedItem | null>(null);
  const [resizingId, setResizingId] = useState<string | null>(null);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number, y: number, itemX: number, itemY: number } | null>(null);
  const trayStartRef = useRef<{ y: number, currentOpen: boolean } | null>(null);

  // --- 手機觸控縮放與移動邏輯 (Pointer Events 兼容手機與電腦) ---
  const handlePointerDown = (e: React.PointerEvent, item: PlacedItem) => {
    // 如果點到縮放手把，就不執行移動邏輯
    if ((e.target as HTMLElement).closest('.resize-handle')) return;
    
    e.stopPropagation();
    setSelectedItem(item);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      itemX: item.x,
      itemY: item.y
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent, item: PlacedItem) => {
    if (!dragStartRef.current || resizingId) return;
    
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    
    updateItem(item.id, {
      x: dragStartRef.current.itemX + dx,
      y: dragStartRef.current.itemY + dy
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    dragStartRef.current = null;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  // 處理縮放邏輯 (支援觸控)
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!resizingId || !canvasRef.current) return;
      const item = items.find(i => i.id === resizingId);
      if (!item) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      // 計算相對於物件左上角的距離
      updateItem(resizingId, { 
        width: Math.max(30, mouseX - item.x), 
        height: Math.max(30, mouseY - item.y) 
      });
    };
    const handleUp = () => setResizingId(null);
    if (resizingId) {
      window.addEventListener('pointermove', handleMove);
      window.addEventListener('pointerup', handleUp);
    }
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [resizingId, items]);

  // --- 家具抽屜拖拉邏輯 ---
  const handleTrayTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    trayStartRef.current = { y: clientY, currentOpen: isTrayOpen };
  };

  const handleTrayTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!trayStartRef.current) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const dy = clientY - trayStartRef.current.y;
    
    // 限制拖拉範圍
    if (trayStartRef.current.currentOpen) {
      setTrayDragY(Math.max(0, dy));
    } else {
      setTrayDragY(Math.min(0, dy));
    }
  };

  const handleTrayTouchEnd = () => {
    if (!trayStartRef.current) return;
    if (Math.abs(trayDragY) > 50) {
      setIsTrayOpen(trayDragY < 0);
    }
    setTrayDragY(0);
    trayStartRef.current = null;
  };

  // --- 搜尋與跳轉 ---
  const filteredItems = useMemo(() => {
    return items.filter(item => 
      (item.note || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  const handleJumpToItem = (item: PlacedItem) => {
    setSelectedItem(item);
    setView('HOME');
    setSearchTerm('');
    // 延遲一下讓畫面轉場後再開筆記，或直接選中即可
  };

  const updateItem = (id: string, updates: Partial<PlacedItem>) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    if (selectedItem?.id === id) {
        setSelectedItem(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const addItem = (type: FurnitureType) => {
    const config = FURNITURE_CONFIG.find(c => c.type === type);
    const newItem: PlacedItem = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      x: window.innerWidth / 2 - (config?.defaultWidth || 50) / 2,
      y: window.innerHeight / 2 - (config?.defaultHeight || 50) / 2,
      width: config?.defaultWidth || 50,
      height: config?.defaultHeight || 50,
      rotation: 0,
      note: ''
    };
    setItems(prev => [...prev, newItem]);
    setIsTrayOpen(false);
    setSelectedItem(newItem);
  };

  const renderProfileNav = () => (
    <div className="fixed inset-0 bg-white/95 z-50 flex flex-col p-8 transition-all duration-500 ease-in-out animate-in fade-in slide-in-from-top-4 overflow-hidden">
      <div className="flex justify-between items-center mb-8">
        <h1 className="art-serif text-2xl font-light tracking-widest text-neutral-800">拾忘</h1>
        <button onClick={() => setView('HOME')} className="p-2"><X size={28} strokeWidth={1} /></button>
      </div>
      
      <nav className="flex flex-col gap-6 mb-8">
        {['PROFILE', 'LIST', 'SHARE'].map((v) => (
          <button 
            key={v}
            onClick={() => setView(v as ViewState)} 
            className={`text-left text-3xl art-serif transition-all ${view === v ? 'text-black font-medium translate-x-2' : 'text-neutral-300'}`}
          >
            {v === 'PROFILE' ? '個人帳號' : v === 'LIST' ? '躲貓貓列表' : '分享房間'}
          </button>
        ))}
      </nav>

      <div className="flex-grow border-t border-neutral-100 pt-8 overflow-hidden flex flex-col">
        {view === 'LIST' && (
          <div className="flex flex-col h-full animate-in fade-in duration-500">
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-300" size={18} />
              <input 
                type="text"
                placeholder="搜尋物件或位置..."
                className="w-full bg-neutral-50 rounded-full py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex-grow overflow-y-auto space-y-3 no-scrollbar pb-20">
              {filteredItems.map(item => (
                <button key={item.id} onClick={() => handleJumpToItem(item)} className="w-full flex justify-between items-center p-4 bg-white border border-neutral-100 rounded-xl shadow-sm active:scale-95 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-neutral-50 rounded-lg flex items-center justify-center text-neutral-400">
                      {FURNITURE_CONFIG.find(c => c.type === item.type)?.icon}
                    </div>
                    <div>
                      <p className="font-medium text-neutral-800">{item.note || '未命名記憶'}</p>
                      <p className="text-[10px] text-neutral-400 uppercase tracking-widest">在 {item.type}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-neutral-300" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#F9F8F6] touch-none">
      {/* 頂部 Header */}
      <header className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-30 pointer-events-none">
        <button onClick={() => setView('PROFILE')} className="w-10 h-10 rounded-full border border-neutral-200 flex items-center justify-center bg-white/80 backdrop-blur-sm pointer-events-auto active:scale-90 transition-transform">
          <User size={18} strokeWidth={1.5} className="text-neutral-500" />
        </button>
        <div className="text-center">
          <h1 className="art-serif text-xl font-light tracking-[0.2em] text-neutral-800">拾忘</h1>
        </div>
        <div className="w-10 h-10 flex items-center justify-center pointer-events-auto opacity-20">
           <Settings size={18} strokeWidth={1.5} />
        </div>
      </header>

      {/* 畫布主區域 */}
      <main 
        ref={canvasRef}
        className="w-full h-full relative bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:40px_40px]"
        onClick={() => { setSelectedItem(null); setView('HOME'); }}
      >
        {items.map(item => {
          const config = FURNITURE_CONFIG.find(c => c.type === item.type);
          const isSelected = selectedItem?.id === item.id;
          
          return (
            <div
              key={item.id}
              onPointerDown={(e) => handlePointerDown(e, item)}
              onPointerMove={(e) => handlePointerMove(e, item)}
              onPointerUp={handlePointerUp}
              style={{ 
                left: item.x, 
                top: item.y, 
                width: item.width, 
                height: item.height,
                transform: `rotate(${item.rotation}deg)`,
                touchAction: 'none'
              }}
              className={`absolute group transition-shadow duration-200 z-20 flex items-center justify-center border ${config?.className} ${isSelected ? 'ring-1 ring-black shadow-xl z-30' : 'border-neutral-300'}`}
            >
              <div className="opacity-20 pointer-events-none">{config?.icon}</div>
              
              {isSelected && (
                <>
                  {/* 控制按鈕: 旋轉, 筆記, 刪除 (三個圈圈) */}
                  <div className="absolute -top-14 left-1/2 -translate-x-1/2 flex gap-3 animate-in zoom-in-75 duration-200">
                    <button 
                      onPointerDown={(e) => e.stopPropagation()} 
                      onClick={(e) => { e.stopPropagation(); updateItem(item.id, { rotation: (item.rotation + 45) % 360 }); }} 
                      className="w-10 h-10 bg-white border border-neutral-100 rounded-full flex items-center justify-center shadow-lg active:scale-90"
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button 
                      onPointerDown={(e) => e.stopPropagation()} 
                      onClick={(e) => { e.stopPropagation(); setIsNoteModalOpen(true); }} 
                      className="w-10 h-10 bg-white border border-neutral-100 rounded-full flex items-center justify-center shadow-lg active:scale-90 text-blue-500"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button 
                      onPointerDown={(e) => e.stopPropagation()} 
                      onClick={(e) => { e.stopPropagation(); setItems(prev => prev.filter(i => i.id !== item.id)); setSelectedItem(null); }} 
                      className="w-10 h-10 bg-white border border-neutral-100 rounded-full flex items-center justify-center shadow-lg active:scale-90 text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {/* 縮放手把 */}
                  <div 
                    onPointerDown={(e) => { e.stopPropagation(); setResizingId(item.id); }}
                    className="resize-handle absolute -bottom-2 -right-2 w-7 h-7 bg-black rounded-full border-4 border-white shadow-lg flex items-center justify-center"
                  >
                    <div className="w-1 h-1 bg-white rounded-full"></div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </main>

      {/* 底部拖拉抽屜 */}
      <div 
        className="fixed bottom-0 left-0 w-full z-40 transition-transform duration-300 ease-out"
        style={{ 
          transform: `translateY(${isTrayOpen ? trayDragY : `calc(100% - 70px + ${trayDragY}px)`})` 
        }}
      >
        <div 
          className="bg-white/95 backdrop-blur-xl border-t border-neutral-100 rounded-t-[32px] px-8 pt-4 pb-12 shadow-[0_-10px_40px_rgba(0,0,0,0.08)]"
          onMouseDown={handleTrayTouchStart}
          onMouseMove={handleTrayTouchMove}
          onMouseUp={handleTrayTouchEnd}
          onTouchStart={handleTrayTouchStart}
          onTouchMove={handleTrayTouchMove}
          onTouchEnd={handleTrayTouchEnd}
        >
          <div className="w-12 h-1 bg-neutral-200 rounded-full mx-auto mb-6"></div>
          
          <h3 className="text-[10px] tracking-[0.4em] text-neutral-400 uppercase text-center mb-8">選擇家具添加座標</h3>
          
          <div className="grid grid-cols-3 gap-6 pb-10">
            {FURNITURE_CONFIG.map(config => (
              <button key={config.type} onClick={() => addItem(config.type)} className="flex flex-col items-center gap-3 active:scale-90 transition-transform">
                <div className="w-16 h-16 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center overflow-hidden">
                    <div className="opacity-40 scale-125">{config.icon}</div>
                </div>
                <span className="text-[10px] tracking-widest text-neutral-400 uppercase font-medium">{config.type}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 記憶筆記彈窗 */}
      {isNoteModalOpen && selectedItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-400 mb-1">{selectedItem.type}</p>
                    <h2 className="art-serif text-2xl font-light">這裏藏著什麼？</h2>
                </div>
                <button onClick={() => setIsNoteModalOpen(false)} className="p-2 text-neutral-300"><X size={20} /></button>
            </div>
            <input 
              type="text"
              autoFocus
              placeholder="輸入物件名稱..."
              className="w-full text-xl font-light border-b border-neutral-100 py-4 focus:outline-none focus:border-black transition-colors bg-transparent"
              value={selectedItem.note}
              onChange={(e) => updateItem(selectedItem.id, { note: e.target.value })}
            />
            <button 
              onClick={() => setIsNoteModalOpen(false)} 
              className="w-full mt-8 py-4 bg-black text-white rounded-xl text-sm tracking-[0.2em] font-medium uppercase"
            >
              封存記憶
            </button>
          </div>
        </div>
      )}

      {/* 側邊導覽頁 */}
      {(view === 'PROFILE' || view === 'LIST' || view === 'SHARE') && renderProfileNav()}
    </div>
  );
};

export default App;
