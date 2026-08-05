export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface AssetState {
  id: string;
  type: string; // 'rect', 'circle', 'image', 'text', etc
  name: string;
  position: Position;
  size: Size;
  rotation: number;
  zIndex: number;
  visibility: boolean;
  opacity: number;
  locked: boolean;
  parentId?: string | null;
  properties?: Record<string, any>; // For extra attrs like url/src, metadata
  tags?: string[];
  hitbox?: { offsetX: number; offsetY: number; width: number; height: number };
}

export interface StageState {
  scale: number;
  position: Position;
}

export interface BuilderState {
  assets: AssetState[];
  selectedIds: string[];
  stage: StageState;
}
