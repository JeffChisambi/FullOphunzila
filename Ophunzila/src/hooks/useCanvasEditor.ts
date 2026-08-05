// Canvas drag/resize logic for experiment layout editor
import { useState, useRef, useCallback, type MouseEvent } from "react";

export type Comp = {
  label: string;
  x: number;
  y: number;
  scale: number;
  rotate: number;
  originalTransform: string;
};

type DragState = {
  idx: number;
  type: "move" | "scale";
  startSVG: { x: number; y: number };
  startVal: { x: number; y: number; scale: number };
};

export function buildTransform(c: Comp): string {
  const r = c.rotate !== 0 ? ` rotate(${c.rotate})` : "";
  return `translate(${c.x}, ${c.y}) scale(${c.scale})${r}`;
}

export function useCanvasEditor(initial: Comp[]) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [comps, setComps] = useState<Comp[]>(initial.map(c => ({ ...c })));
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);

  const toSVG = useCallback((e: { clientX: number; clientY: number }) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 400,
      y: ((e.clientY - rect.top) / rect.height) * 300,
    };
  }, []);

  const startMove = useCallback((e: MouseEvent, idx: number) => {
    e.stopPropagation();
    e.preventDefault();
    const pos = toSVG(e);
    setSelected(idx);
    setDrag({ idx, type: "move", startSVG: pos, startVal: { x: comps[idx].x, y: comps[idx].y, scale: comps[idx].scale } });
  }, [comps, toSVG]);

  const startScale = useCallback((e: MouseEvent, idx: number) => {
    e.stopPropagation();
    e.preventDefault();
    const pos = toSVG(e);
    setDrag({ idx, type: "scale", startSVG: pos, startVal: { x: comps[idx].x, y: comps[idx].y, scale: comps[idx].scale } });
  }, [comps, toSVG]);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!drag) return;
    const pos = toSVG(e);
    const dx = pos.x - drag.startSVG.x;
    const dy = pos.y - drag.startSVG.y;
    setComps(prev => prev.map((c, i) => {
      if (i !== drag.idx) return c;
      if (drag.type === "move") return { ...c, x: Math.round(drag.startVal.x + dx), y: Math.round(drag.startVal.y + dy) };
      const delta = Math.sqrt(dx * dx + dy * dy) * (dx + dy > 0 ? 1 : -1);
      return { ...c, scale: Math.max(0.1, Math.round((drag.startVal.scale + delta * 0.005) * 100) / 100) };
    }));
  }, [drag, toSVG]);

  const onMouseUp = useCallback(() => setDrag(null), []);

  const updateComp = useCallback((idx: number, patch: Partial<Comp>) => {
    setComps(prev => prev.map((c, i) => i === idx ? { ...c, ...patch } : c));
  }, []);

  const deselect = useCallback(() => setSelected(null), []);

  return { svgRef, comps, selected, drag, startMove, startScale, onMouseMove, onMouseUp, updateComp, deselect };
}
