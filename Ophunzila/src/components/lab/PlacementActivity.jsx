import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import GuidedArrow from "./GuidedArrow";

/**
 * PlacementActivity — a reusable, guided drag-and-place interaction.
 *
 * The student drags each piece from the tray into its correct drop zone,
 * guided by animated arrows and pulsing highlights. Advancement should be
 * gated on `onComplete`.
 *
 * @param {string} instruction        Prompt shown above the board.
 * @param {Array}  pieces  [{ id, label, Icon, color }]
 * @param {Array}  zones   [{ id, label, sublabel, Icon, accept: string[], tone }]
 *                         `accept` lists the piece ids this zone accepts.
 * @param {Function} onComplete       Called once every piece is correctly placed.
 * @param {string} doneMessage        Message shown when complete.
 * @param {Function} onReset          Optional external reset hook.
 */
export default function PlacementActivity({
  instruction,
  pieces,
  zones,
  onComplete,
  doneMessage = "All pieces placed — well done!",
}) {
  const zoneRefs = useRef({});
  const [placed, setPlaced] = useState({}); // pieceId -> zoneId
  const [wrongId, setWrongId] = useState(null);

  const allDone = pieces.every((p) => placed[p.id]);

  useEffect(() => {
    if (allDone) onComplete?.();
  }, [allDone, onComplete]);

  const handleDragEnd = useCallback(
    (pieceId, point) => {
      for (const z of zones) {
        const el = zoneRefs.current[z.id];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const inside =
          point.x >= r.left && point.x <= r.right && point.y >= r.top && point.y <= r.bottom;
        if (inside) {
          if (z.accept.includes(pieceId)) {
            setPlaced((prev) => ({ ...prev, [pieceId]: z.id }));
          } else {
            // dropped in the wrong zone — flash feedback
            setWrongId(pieceId);
            setTimeout(() => setWrongId(null), 700);
          }
          return;
        }
      }
    },
    [zones]
  );

  const resetAll = () => setPlaced({});

  const trayPieces = pieces.filter((p) => !placed[p.id]);
  const nextPiece = trayPieces[0];

  return (
    <div className="w-full space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-foreground">{instruction}</p>
        {Object.keys(placed).length > 0 && !allDone && (
          <button
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        )}
      </div>

      {/* Drop zones */}
      <div className={`grid gap-4 ${zones.length > 2 ? "sm:grid-cols-3" : "grid-cols-2"}`}>
        {zones.map((z) => {
          const placedHere = pieces.filter((p) => placed[p.id] === z.id);
          const expecting = z.accept.some((id) => !placed[id]);
          const isNextTarget = nextPiece && z.accept.includes(nextPiece.id) && expecting;
          const tone = z.tone || "#16a064";
          return (
            <div key={z.id} className="relative flex flex-col items-center">
              {/* Guiding arrow above the next target zone */}
              <div className="h-8 flex items-end justify-center">
                <AnimatePresence>
                  {isNextTarget && <GuidedArrow direction="down" label="Drop here" color={tone} />}
                </AnimatePresence>
              </div>

              <div
                ref={(el) => (zoneRefs.current[z.id] = el)}
                className="relative w-full rounded-2xl border-2 border-dashed p-4 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[150px]"
                style={{
                  borderColor: expecting ? `${tone}80` : `${tone}40`,
                  background: `${tone}0d`,
                  boxShadow: isNextTarget ? `0 0 0 4px ${tone}22` : "none",
                }}
              >
                {isNextTarget && (
                  <motion.div
                    aria-hidden
                    className="absolute inset-0 rounded-2xl"
                    style={{ border: `2px solid ${tone}` }}
                    animate={{ opacity: [0.15, 0.5, 0.15], scale: [1, 1.015, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                )}

                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-2"
                  style={{ background: `${tone}1a`, color: tone }}
                >
                  <z.Icon className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold" style={{ color: tone }}>
                  {z.label}
                </p>
                {z.sublabel && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">{z.sublabel}</p>
                )}

                {/* Pieces placed in this zone */}
                {placedHere.length > 0 && (
                  <div className="flex flex-wrap gap-2 justify-center mt-3">
                    {placedHere.map((p) => (
                      <motion.div
                        key={p.id}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 18 }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-white text-xs font-bold shadow-md"
                        style={{ background: p.color || tone }}
                      >
                        <p.Icon className="w-3.5 h-3.5" />
                        {p.label}
                        <Check className="w-3.5 h-3.5" />
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tray of draggable pieces */}
      <div className="rounded-2xl border border-border bg-card/60 backdrop-blur-sm p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3 text-center">
          {allDone ? "Tray empty" : "Drag each piece into place"}
        </p>

        {allDone ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 py-2 text-sm font-bold text-primary"
          >
            <Check className="w-5 h-5" /> {doneMessage}
          </motion.div>
        ) : (
          <div className="flex flex-wrap items-start justify-center gap-6 py-1 min-h-[76px]">
            {trayPieces.map((p, i) => (
              <div key={p.id} className="relative flex flex-col items-center">
                <div className="h-7">
                  {i === 0 && <GuidedArrow direction="up" label="Drag" color={p.color || "#16a064"} />}
                </div>
                <motion.div
                  drag
                  dragSnapToOrigin
                  whileDrag={{ scale: 1.14, zIndex: 60, cursor: "grabbing" }}
                  onDragEnd={(_e, info) => handleDragEnd(p.id, info.point)}
                  animate={wrongId === p.id ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                  transition={{ duration: 0.4 }}
                  className="cursor-grab active:cursor-grabbing touch-none inline-flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl bg-card border-2 shadow-sm"
                  style={{ borderColor: `${p.color || "#16a064"}55` }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${p.color || "#16a064"}1a`, color: p.color || "#16a064" }}
                  >
                    <p.Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-foreground">{p.label}</span>
                </motion.div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
