
import React from 'react';
import { 
  Layout, 
  Armchair, 
  Columns, 
  Library, 
  Box, 
  Maximize, 
  DoorClosed,
  Table as TableIcon
} from 'lucide-react';
import { FurnitureType } from './types';

export interface FurnitureStyle {
  type: FurnitureType;
  icon: React.ReactNode;
  defaultWidth: number;
  defaultHeight: number;
  className: string;
}

export const FURNITURE_CONFIG: FurnitureStyle[] = [
  { 
    type: FurnitureType.DESK, 
    icon: <Layout size={18} />, 
    defaultWidth: 120, 
    defaultHeight: 60,
    className: "border-neutral-800 bg-stone-100/50" 
  },
  { 
    type: FurnitureType.TABLE, 
    icon: <TableIcon size={18} />, 
    defaultWidth: 100, 
    defaultHeight: 100,
    className: "border-neutral-800 bg-stone-50" 
  },
  { 
    type: FurnitureType.CHAIR, 
    icon: <Armchair size={14} />, 
    defaultWidth: 45, 
    defaultHeight: 45,
    className: "border-neutral-600 bg-white" 
  },
  { 
    type: FurnitureType.CABINET, 
    icon: <Columns size={18} />, 
    defaultWidth: 140, 
    defaultHeight: 40,
    className: "border-neutral-800 bg-stone-200/30" 
  },
  { 
    type: FurnitureType.SHELF, 
    icon: <Library size={18} />, 
    defaultWidth: 120, 
    defaultHeight: 30,
    className: "border-neutral-800 border-double border-b-4 bg-white" 
  },
  { 
    type: FurnitureType.BOX_S, 
    icon: <Box size={12} />, 
    defaultWidth: 30, 
    defaultHeight: 30,
    className: "border-neutral-400 border-dashed bg-transparent" 
  },
  { 
    type: FurnitureType.BOX_M, 
    icon: <Box size={16} />, 
    defaultWidth: 50, 
    defaultHeight: 50,
    className: "border-neutral-400 border-dashed bg-transparent" 
  },
  { 
    type: FurnitureType.BOX_L, 
    icon: <Box size={20} />, 
    defaultWidth: 80, 
    defaultHeight: 80,
    className: "border-neutral-400 border-dashed bg-transparent" 
  },
  { 
    type: FurnitureType.WALL, 
    icon: <Maximize size={18} />, 
    defaultWidth: 200, 
    defaultHeight: 8,
    className: "bg-neutral-800 border-none" 
  },
  { 
    type: FurnitureType.DOOR, 
    icon: <DoorClosed size={18} />, 
    defaultWidth: 60, 
    defaultHeight: 10,
    className: "border-neutral-800 border-l-4 rounded-tr-full bg-white/20" 
  },
];
