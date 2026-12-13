import React from "react";
import { motion } from "framer-motion";

/**
 * GuidedArrow — an animated, bouncing arrow that guides the student toward
 * where to act (a drop zone, a button, etc.). Brand green by default.
 *
 * @param {"down"|"up"|"left"|"right"} direction  Which way the arrow points.
 * @param {string}  label   Optional text shown beside the arrow.
 * @param {string}  color   Arrow / text color.
 * @param {number}  size    Arrow head size in px.
 */
export default function GuidedArrow({
  direction = "down",
  label,
  color = "#16a064",
  size = 26,
  className = "",
}) {
  const rotation = { down: 0, up: 180, left: 90, right: -90 }[direction] ?? 0;

  // Bounce along the pointing axis
  const isVertical = direction === "down" || direction === "up";
  const shift = direction === "down" || direction === "right" ? 8 : -8;
  const anim = isVertical ? { y: [0, shift, 0] } : { x: [0, shift, 0] };

  const isRow = direction === "left" || direction === "right";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`pointer-events-none select-none flex ${isRow ? "flex-row" : "flex-col"} items-center gap-1 ${className}`}
    >
      {label && (direction === "up" || direction === "left") && (
        <span
          className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full"
          style={{ color, background: `${color}1a` }}
        >
          {label}
        </span>
      )}

      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        animate={anim}
        transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
        style={{ transform: `rotate(${rotation}deg)`, filter: `drop-shadow(0 2px 4px ${color}55)` }}
      >
        <path
          d="M12 3 L12 19 M12 19 L6 13 M12 19 L18 13"
          stroke={color}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>

      {label && (direction === "down" || direction === "right") && (
        <span
          className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full"
          style={{ color, background: `${color}1a` }}
        >
          {label}
        </span>
      )}
    </motion.div>
  );
}
