import React from "react";
import { motion } from "framer-motion";

export default function BiologyIcon({ active = false, size = 32 }) {
    const colorDark = active ? "#0d7f73" : "#1dbb8d";
    const colorLight = active ? "#1dbb8d" : "#4dd9b0";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* -- LEFT backbone strand (sigmoid S-curve twisting inward) -- */}
            <path
                d="M10,3 C14,6 8,10 12,13 C16,16 8,20 12,23 C14,26 10,29 10,29"
                stroke={colorDark}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 1 : 0.7}
            />

            {/* -- RIGHT backbone strand (mirror sigmoid) -- */}
            <path
                d="M22,3 C18,6 24,10 20,13 C16,16 24,20 20,23 C18,26 22,29 22,29"
                stroke={colorDark}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 1 : 0.7}
            />

            {/* -- BASE PAIR RUNGS -- 
           Each rung connects a point on the left strand to the right strand.
           Rungs widen at top/bottom (strands apart) and narrow at middle (strands cross).
           Left backbone pts:  y≈5, y≈8, y≈11, y≈13.5, y≈16, y≈18.5, y≈21, y≈24, y≈27
           Right backbone pts: mirror
      -- */}

            {/* Rung 1 — top, strands far apart */}
            <line x1="10.5" y1="5.5" x2="21.5" y2="5.5" stroke={colorLight} strokeWidth="1.3" strokeLinecap="round" opacity={active ? 0.85 : 0.55} />
            {/* Rung 2 */}
            <line x1="9" y1="8.8" x2="23" y2="8.8" stroke={colorLight} strokeWidth="1.3" strokeLinecap="round" opacity={active ? 0.8 : 0.5} />
            {/* Rung 3 — strands converging */}
            <line x1="10.5" y1="12" x2="21.5" y2="12" stroke={colorLight} strokeWidth="1.1" strokeLinecap="round" opacity={active ? 0.75 : 0.45} />
            {/* Rung 4 — near crossing point (narrow) */}
            <line x1="13.5" y1="14.2" x2="18.5" y2="14.2" stroke={colorLight} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.65 : 0.38} />
            {/* Rung 5 — crossing / middle (shortest) */}
            <line x1="15" y1="16" x2="17" y2="16" stroke={colorLight} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.55 : 0.32} />
            {/* Rung 6 — expanding again */}
            <line x1="13.5" y1="17.8" x2="18.5" y2="17.8" stroke={colorLight} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.65 : 0.38} />
            {/* Rung 7 */}
            <line x1="10.5" y1="20" x2="21.5" y2="20" stroke={colorLight} strokeWidth="1.1" strokeLinecap="round" opacity={active ? 0.75 : 0.45} />
            {/* Rung 8 */}
            <line x1="9" y1="23.2" x2="23" y2="23.2" stroke={colorLight} strokeWidth="1.3" strokeLinecap="round" opacity={active ? 0.8 : 0.5} />
            {/* Rung 9 — bottom, strands far apart */}
            <line x1="10.5" y1="26.5" x2="21.5" y2="26.5" stroke={colorLight} strokeWidth="1.3" strokeLinecap="round" opacity={active ? 0.85 : 0.55} />

            {/* -- NUCLEOTIDE BASE CIRCLES (A-T / G-C pairs, two per rung) -- */}
            {/* Rung 1 */}
            <circle cx="11.5" cy="5.5" r="1.4" fill={colorDark} opacity={active ? 0.95 : 0.65} />
            <circle cx="20.5" cy="5.5" r="1.4" fill="#fff" opacity="0.9" />
            {/* Rung 2 */}
            <circle cx="9.8" cy="8.8" r="1.4" fill="#fff" opacity="0.85" />
            <circle cx="22.2" cy="8.8" r="1.4" fill={colorDark} opacity={active ? 0.95 : 0.65} />
            {/* Rung 3 */}
            <circle cx="11.5" cy="12" r="1.3" fill={colorDark} opacity={active ? 0.9 : 0.6} />
            <circle cx="20.5" cy="12" r="1.3" fill="#fff" opacity="0.85" />
            {/* Rung 7 */}
            <circle cx="11.5" cy="20" r="1.3" fill="#fff" opacity="0.85" />
            <circle cx="20.5" cy="20" r="1.3" fill={colorDark} opacity={active ? 0.9 : 0.6} />
            {/* Rung 8 */}
            <circle cx="9.8" cy="23.2" r="1.4" fill={colorDark} opacity={active ? 0.95 : 0.65} />
            <circle cx="22.2" cy="23.2" r="1.4" fill="#fff" opacity="0.85" />
            {/* Rung 9 */}
            <circle cx="11.5" cy="26.5" r="1.4" fill="#fff" opacity="0.9" />
            <circle cx="20.5" cy="26.5" r="1.4" fill={colorDark} opacity={active ? 0.95 : 0.65} />

            {/* -- ANIMATED SCANNING PULSE (active only) — travels down the helix -- */}
            {active && (
                <motion.rect
                    x="7" y="0" width="18" height="4" rx="2"
                    fill={colorLight}
                    opacity={0}
                    animate={{ y: [0, 28, 0], opacity: [0, 0.22, 0] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                />
            )}

            {/* -- GLOW DOT on top backbone end -- */}
            <motion.circle
                cx="10" cy="3" r="1.6"
                fill={colorDark}
                opacity={active ? 0.9 : 0.45}
                animate={active ? { scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] } : {}}
                transition={{ duration: 1.6, repeat: Infinity }}
            />
            <motion.circle
                cx="22" cy="3" r="1.6"
                fill={colorDark}
                opacity={active ? 0.9 : 0.45}
                animate={active ? { scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] } : {}}
                transition={{ duration: 1.6, repeat: Infinity, delay: 0.8 }}
            />
        </svg>
    );
}