import { create } from 'zustand';
import { AssetState, StageState } from '../../types/builder';

export interface StateSnapshot {
  assets: AssetState[];
}

interface BuilderStore {
  assets: AssetState[];
  selectedIds: string[];
  stage: StageState;
  history: StateSnapshot[];
  historyIndex: number;
  snapEnabled: boolean;

  // Actions
  toggleSnap: () => void;
  setAssets: (assets: AssetState[]) => void;
  addAsset: (asset: AssetState) => void;
  updateAsset: (id: string, updates: Partial<AssetState>) => void;
  removeAsset: (id: string) => void;
  selectAssets: (ids: string[]) => void;
  setStageState: (state: Partial<StageState>) => void;
  reorderAsset: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  
  // History
  undo: () => void;
  redo: () => void;
  _saveSnapshot: () => void;
}

export const useBuilderStore = create<BuilderStore>((set, get) => ({
  assets: [],
  selectedIds: [],
  stage: { scale: 1, position: { x: 0, y: 0 } },
  snapEnabled: true,
  history: [{ assets: [] }],
  historyIndex: 0,

  toggleSnap: () => set((state) => ({ snapEnabled: !state.snapEnabled })),

  _saveSnapshot: () => {
    const { assets, history, historyIndex } = get();
    const currentSnapshot = { assets: structuredClone(assets) };
    const newHistory = [...history.slice(0, historyIndex + 1), currentSnapshot];
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  setAssets: (assets) => {
    set({ assets });
    get()._saveSnapshot();
  },

  addAsset: (asset) => {
    set((state) => ({ assets: [...state.assets, asset] }));
    get()._saveSnapshot();
  },

  updateAsset: (id, updates) => {
    set((state) => {
      const oldAsset = state.assets.find(a => a.id === id);
      if (!oldAsset) return state;

      let dx = 0;
      let dy = 0;
      
      if (updates.position) {
         dx = updates.position.x - oldAsset.position.x;
         dy = updates.position.y - oldAsset.position.y;
      }

      const updatedAsset = { ...oldAsset, ...updates };
      let newAssets = state.assets.map((a) => (a.id === id ? updatedAsset : a));

      if (dx !== 0 || dy !== 0) {
         const moveChildren = (parentId: string, parentDx: number, parentDy: number) => {
             const children = newAssets.filter(a => a.parentId === parentId);
             children.forEach(child => {
                 const newPos = { x: child.position.x + parentDx, y: child.position.y + parentDy };
                 newAssets = newAssets.map(a => a.id === child.id ? { ...a, position: newPos } : a);
                 moveChildren(child.id, parentDx, parentDy);
             });
         };
         moveChildren(id, dx, dy);
      }

      return { assets: newAssets };
    });
    get()._saveSnapshot();
  },

  removeAsset: (id) => {
    set((state) => ({
      assets: state.assets.filter((a) => a.id !== id && a.parentId !== id), // Also remove children
      selectedIds: state.selectedIds.filter((sid) => sid !== id),
    }));
    get()._saveSnapshot();
  },

  selectAssets: (ids) => {
    set({ selectedIds: ids });
  },

  setStageState: (updates) => {
    set((state) => ({ stage: { ...state.stage, ...updates } }));
  },

  reorderAsset: (id, direction) => {
    const { assets } = get();
    const index = assets.findIndex((a) => a.id === id);
    if (index === -1) return;

    const newAssets = [...assets];
    const item = newAssets.splice(index, 1)[0];

    if (direction === 'up' && index < assets.length - 1) {
      newAssets.splice(index + 1, 0, item);
    } else if (direction === 'down' && index > 0) {
      newAssets.splice(index - 1, 0, item);
    } else if (direction === 'top') {
      newAssets.push(item);
    } else if (direction === 'bottom') {
      newAssets.unshift(item);
    } else {
      return; // No change
    }

    // Fix z-index after reordering to retain correctness if we rely on sort
    newAssets.forEach((asset, idx) => {
       asset.zIndex = idx;
    });

    set({ assets: newAssets });
    get()._saveSnapshot();
  },

  undo: () => {
    const { historyIndex, history } = get();
    if (historyIndex > 0) {
      set({
        historyIndex: historyIndex - 1,
        assets: structuredClone(history[historyIndex - 1].assets),
      });
    }
  },

  redo: () => {
    const { historyIndex, history } = get();
    if (historyIndex < history.length - 1) {
      set({
        historyIndex: historyIndex + 1,
        assets: structuredClone(history[historyIndex + 1].assets),
      });
    }
  },
}));
