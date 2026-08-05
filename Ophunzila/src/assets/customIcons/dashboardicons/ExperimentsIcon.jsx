import React from "react";
import { motion } from "framer-motion";

export default function ExperimentsIcon({ active = false, size = 120 }) {
    const colorDark = active ? "#166534" : "#1e8568";
    const colorLight = active ? "#22c55e" : "#4ade80";
    const colorFill = active ? "#1e8568" : "#22c55e";

    return (
        <svg viewBox="0 0 120 120" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">

            {/* ════════════════════════════════════════
          BACKGROUND GRID (subtle graph paper)
      ════════════════════════════════════════ */}
            {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110].map(v => (
                <React.Fragment key={v}>
                    <line x1={v} y1="5" x2={v} y2="115" stroke={colorDark} strokeWidth="0.3" opacity="0.08" />
                    <line x1="5" y1={v} x2="115" y2={v} stroke={colorDark} strokeWidth="0.3" opacity="0.08" />
                </React.Fragment>
            ))}

            {/* ════════════════════════════════════════
          CENTRAL ERLENMEYER FLASK
      ════════════════════════════════════════ */}
            {/* Flask body */}
            <path
                d="M46,18 L46,52 L20,88 Q17,93 20,97 Q23,101 28,101 L92,101 Q97,101 100,97 Q103,93 100,88 L74,52 L74,18"
                stroke={colorDark}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={colorFill}
                fillOpacity={active ? 0.1 : 0.05}
                opacity={active ? 1 : 0.75}
            />
            {/* Flask neck rim */}
            <line x1="42" y1="18" x2="78" y2="18" stroke={colorDark} strokeWidth="3" strokeLinecap="round" opacity={active ? 0.9 : 0.65} />
            {/* Flask neck label band */}
            <rect x="45" y="22" width="30" height="5" rx="2" fill={colorDark} fillOpacity={active ? 0.2 : 0.1} />

            {/* Liquid fill */}
            <path
                d="M28,80 Q36,75 60,78 Q84,81 92,80 L100,88 Q103,93 100,97 Q97,101 92,101 L28,101 Q23,101 20,97 Q17,93 20,88 Z"
                fill={colorFill}
                opacity={active ? 0.55 : 0.3}
            />
            {/* Liquid highlight / sheen */}
            <path
                d="M28,80 Q36,74 60,78 Q84,82 92,80"
                stroke="#fff"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
                opacity="0.4"
            />

            {/* Bubbles inside flask */}
            <motion.circle cx="40" cy="90" r="3"
                fill="#fff" opacity={active ? 0.6 : 0.3}
                animate={active ? { cy: [90, 80, 90], opacity: [0.3, 0.7, 0.3] } : {}}
                transition={{ duration: 2.2, repeat: Infinity }}
            />
            <motion.circle cx="60" cy="94" r="2"
                fill="#fff" opacity={active ? 0.5 : 0.25}
                animate={active ? { cy: [94, 84, 94], opacity: [0.3, 0.6, 0.3] } : {}}
                transition={{ duration: 1.8, repeat: Infinity, delay: 0.4 }}
            />
            <motion.circle cx="76" cy="91" r="2.5"
                fill="#fff" opacity={active ? 0.55 : 0.28}
                animate={active ? { cy: [91, 82, 91], opacity: [0.3, 0.65, 0.3] } : {}}
                transition={{ duration: 2.6, repeat: Infinity, delay: 0.9 }}
            />

            {/* Steam wisps */}
            <motion.path d="M53,16 Q50,10 53,5" stroke={colorLight} strokeWidth="1.2" strokeLinecap="round" fill="none"
                opacity={active ? 0.6 : 0.25}
                animate={active ? { opacity: [0.2, 0.7, 0.2], y: [0, -2, 0] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.path d="M60,14 Q57,8 60,3" stroke={colorLight} strokeWidth="1.2" strokeLinecap="round" fill="none"
                opacity={active ? 0.6 : 0.25}
                animate={active ? { opacity: [0.2, 0.7, 0.2], y: [0, -2, 0] } : {}}
                transition={{ duration: 2.4, repeat: Infinity, delay: 0.3 }}
            />
            <motion.path d="M67,16 Q70,10 67,5" stroke={colorLight} strokeWidth="1.2" strokeLinecap="round" fill="none"
                opacity={active ? 0.6 : 0.25}
                animate={active ? { opacity: [0.2, 0.7, 0.2], y: [0, -2, 0] } : {}}
                transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }}
            />

            {/* ════════════════════════════════════════
          ATOM ORBIT — top-right corner
      ════════════════════════════════════════ */}
            {/* Nucleus */}
            <circle cx="98" cy="22" r="4" fill={colorDark} opacity={active ? 0.8 : 0.45} />
            <circle cx="98" cy="22" r="2" fill="#fff" opacity="0.7" />
            {/* Orbit rings */}
            <ellipse cx="98" cy="22" rx="12" ry="5" stroke={colorDark} strokeWidth="1.2" fill="none" opacity={active ? 0.55 : 0.3} />
            <ellipse cx="98" cy="22" rx="12" ry="5" stroke={colorDark} strokeWidth="1.2" fill="none" opacity={active ? 0.55 : 0.3}
                transform="rotate(60 98 22)" />
            <ellipse cx="98" cy="22" rx="12" ry="5" stroke={colorDark} strokeWidth="1.2" fill="none" opacity={active ? 0.55 : 0.3}
                transform="rotate(120 98 22)" />
            {/* Electron */}
            <motion.circle cx="110" cy="22" r="2" fill={colorLight} opacity={active ? 0.9 : 0.5}
                animate={active ? {
                    cx: [110, 98, 86, 98, 110],
                    cy: [22, 27, 22, 17, 22]
                } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />

            {/* ════════════════════════════════════════
          DNA HELIX — left side
      ════════════════════════════════════════ */}
            <path d="M12,30 C16,33 10,38 14,41 C18,44 10,49 14,52 C16,55 12,58 12,58"
                stroke={colorDark} strokeWidth="1.8" strokeLinecap="round" fill="none" opacity={active ? 0.85 : 0.5} />
            <path d="M22,30 C18,33 24,38 20,41 C16,44 24,49 20,52 C18,55 22,58 22,58"
                stroke={colorDark} strokeWidth="1.8" strokeLinecap="round" fill="none" opacity={active ? 0.85 : 0.5} />
            {/* Rungs */}
            {[[12.5, 32, 21.5, 32], [11, 35.5, 23, 35.5], [13, 39, 21, 39], [15.5, 41.5, 18.5, 41.5], [13, 44, 21, 44], [11, 47.5, 23, 47.5], [12.5, 51, 21.5, 51], [12.5, 55, 21.5, 55]].map(([x1, y1, x2, y2], i) => (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={colorLight} strokeWidth="1.1" strokeLinecap="round"
                    opacity={active ? 0.7 : 0.4} />
            ))}
            {/* Helix base dots */}
            <circle cx="12.5" cy="32" r="1.5" fill={colorDark} opacity={active ? 0.9 : 0.55} />
            <circle cx="21.5" cy="32" r="1.5" fill="#fff" opacity="0.85" />
            <circle cx="12.5" cy="51" r="1.5" fill="#fff" opacity="0.85" />
            <circle cx="21.5" cy="51" r="1.5" fill={colorDark} opacity={active ? 0.9 : 0.55} />

            {/* ════════════════════════════════════════
          SINE WAVE GRAPH — bottom left
      ════════════════════════════════════════ */}
            {/* Axes */}
            <line x1="6" y1="110" x2="42" y2="110" stroke={colorDark} strokeWidth="1.2" strokeLinecap="round" opacity={active ? 0.7 : 0.45} />
            <line x1="6" y1="98" x2="6" y2="115" stroke={colorDark} strokeWidth="1.2" strokeLinecap="round" opacity={active ? 0.7 : 0.45} />
            {/* Wave */}
            <path d="M6,110 C10,110 12,100 16,100 C20,100 22,118 26,118 C30,118 32,105 36,105 C38,105 40,110 42,110"
                stroke={colorLight} strokeWidth="1.8" strokeLinecap="round" fill="none" opacity={active ? 0.85 : 0.5} />
            {/* Area fill */}
            <path d="M6,110 C10,110 12,100 16,100 C20,100 22,118 26,118 C30,118 32,105 36,105 C38,105 40,110 42,110 L42,110 L6,110 Z"
                fill={colorFill} fillOpacity={active ? 0.15 : 0.07} />

            {/* ════════════════════════════════════════
          MOLECULE — bottom right
      ════════════════════════════════════════ */}
            {/* Bonds */}
            <line x1="88" y1="108" x2="100" y2="100" stroke={colorDark} strokeWidth="1.4" opacity={active ? 0.7 : 0.4} />
            <line x1="100" y1="100" x2="112" y2="108" stroke={colorDark} strokeWidth="1.4" opacity={active ? 0.7 : 0.4} />
            <line x1="100" y1="100" x2="100" y2="88" stroke={colorDark} strokeWidth="1.4" opacity={active ? 0.7 : 0.4} />
            <line x1="88" y1="108" x2="80" y2="115" stroke={colorDark} strokeWidth="1.2" opacity={active ? 0.5 : 0.3} />
            <line x1="112" y1="108" x2="116" y2="116" stroke={colorDark} strokeWidth="1.2" opacity={active ? 0.5 : 0.3} />
            {/* Atoms */}
            <circle cx="100" cy="100" r="5.5" fill={colorDark} opacity={active ? 0.85 : 0.55} />
            <circle cx="100" cy="100" r="2.5" fill="#fff" opacity="0.8" />
            <circle cx="88" cy="108" r="4" fill={colorLight} opacity={active ? 0.8 : 0.5} />
            <circle cx="112" cy="108" r="4" fill={colorLight} opacity={active ? 0.8 : 0.5} />
            <circle cx="100" cy="88" r="3.5" fill={colorDark} opacity={active ? 0.75 : 0.45} />
            <circle cx="80" cy="115" r="2.5" fill={colorLight} opacity={active ? 0.65 : 0.38} />
            <circle cx="116" cy="116" r="2.5" fill={colorLight} opacity={active ? 0.65 : 0.38} />

            {/* ════════════════════════════════════════
          FLOATING PARTICLES / SPARKLES
      ════════════════════════════════════════ */}
            <motion.circle cx="34" cy="65" r="1.5" fill={colorLight} opacity={active ? 0.6 : 0.2}
                animate={active ? { scale: [1, 1.8, 1], opacity: [0.3, 0.8, 0.3] } : {}}
                transition={{ duration: 1.6, repeat: Infinity, delay: 0.2 }}
            />
            <motion.circle cx="88" cy="60" r="1.2" fill={colorLight} opacity={active ? 0.5 : 0.15}
                animate={active ? { scale: [1, 2, 1], opacity: [0.2, 0.7, 0.2] } : {}}
                transition={{ duration: 2.1, repeat: Infinity, delay: 0.7 }}
            />
            <motion.circle cx="50" cy="112" r="1" fill={colorLight} opacity={active ? 0.5 : 0.15}
                animate={active ? { scale: [1, 2, 1], opacity: [0.2, 0.7, 0.2] } : {}}
                transition={{ duration: 1.9, repeat: Infinity, delay: 1.1 }}
            />

            {/* ════════════════════════════════════════
          MEASUREMENT RULER — right edge
      ════════════════════════════════════════ */}
            <rect x="108" y="60" width="8" height="48" rx="2" fill={colorDark} fillOpacity={active ? 0.12 : 0.06}
                stroke={colorDark} strokeWidth="1.2" opacity={active ? 0.6 : 0.35} />
            {[65, 72, 79, 86, 93, 100].map((y, i) => (
                <line key={i} x1="108" y1={y} x2={i % 2 === 0 ? 112 : 110} y2={y}
                    stroke={colorDark} strokeWidth="0.9" strokeLinecap="round" opacity={active ? 0.7 : 0.4} />
            ))}

            {/* ════════════════════════════════════════
          ANIMATED SCAN LINE (active)
      ════════════════════════════════════════ */}
            {active && (
                <motion.rect
                    x="5" y="0" width="110" height="3" rx="1.5"
                    fill={colorLight}
                    opacity={0}
                    animate={{ y: [10, 110, 10], opacity: [0, 0.12, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                />
            )}

        </svg>
    );
}