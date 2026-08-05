import React from "react";
import { motion } from "framer-motion";

export default function AnswerAnytimeIcon({ glow = true }) {
    return (
        <svg
            viewBox="0 0 512 512"
            className="w-full h-full max-w-[512px]"
            style={{
                filter: glow
                    ? "drop-shadow(0 18px 30px rgba(16,185,129,0.25))"
                    : "drop-shadow(0 8px 18px rgba(0,0,0,0.15))",
            }}
        >
            <defs>
                <linearGradient id="aa-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="aa-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="aa-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#aa-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#aa-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Clock face — "anytime" */}
                <circle cx="256" cy="200" r="100" fill="#f2fff7" filter="url(#aa-shadow)" />
                <circle cx="256" cy="200" r="88" fill="none" stroke="#91d9b1" strokeWidth="4" />

                {/* Clock tick marks */}
                {Array.from({ length: 12 }).map((_, i) => {
                    const angle = (i * 30 - 90) * (Math.PI / 180);
                    const r1 = 72, r2 = 82;
                    return (
                        <line
                            key={i}
                            x1={256 + r1 * Math.cos(angle)}
                            y1={200 + r1 * Math.sin(angle)}
                            x2={256 + r2 * Math.cos(angle)}
                            y2={200 + r2 * Math.sin(angle)}
                            stroke="#91d9b1"
                            strokeWidth={i % 3 === 0 ? 3 : 1.5}
                            strokeLinecap="round"
                        />
                    );
                })}

                {/* Hour labels */}
                {[12, 3, 6, 9].map((n, i) => {
                    const angle = (i * 90 - 90) * (Math.PI / 180);
                    return (
                        <text
                            key={n}
                            x={256 + 58 * Math.cos(angle)}
                            y={200 + 58 * Math.sin(angle) + 4}
                            textAnchor="middle"
                            fontSize="16"
                            fontWeight="700"
                            fill="#16a064"
                            opacity="0.6"
                        >
                            {n}
                        </text>
                    );
                })}

                {/* Hour hand — pointing to ~10 */}
                <line x1="256" y1="200" x2="218" y2="162" stroke="#16a064" strokeWidth="5" strokeLinecap="round" />
                {/* Minute hand — pointing to ~2 */}
                <line x1="256" y1="200" x2="296" y2="148" stroke="#16a064" strokeWidth="3.5" strokeLinecap="round" />
                {/* Center dot */}
                <circle cx="256" cy="200" r="6" fill="#16a064" />
                <circle cx="256" cy="200" r="3" fill="#33c278" />

                {/* Stars around clock = day & night / anytime */}
                <motion.g
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                    <text x="122" y="118" fontSize="22" fill="#ffb703">★</text>
                    <text x="370" y="118" fontSize="16" fill="#ffb703" opacity="0.7">★</text>
                    <text x="355" y="290" fontSize="12" fill="#ffb703" opacity="0.5">★</text>
                </motion.g>

                {/* Chat bubble — answer */}
                <rect x="130" y="320" width="252" height="100" rx="26" fill="#fff" opacity="0.88" filter="url(#aa-shadow)" />
                <polygon points="200,420 176,460 230,420" fill="#fff" opacity="0.88" />

                {/* Checkmark answer */}
                <circle cx="186" cy="370" r="22" fill="#16a064" opacity="0.15" />
                <path
                    d="M175,370 L184,380 L200,358"
                    fill="none"
                    stroke="#16a064"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Answer lines */}
                <rect x="222" y="353" width="130" height="8" rx="4" fill="#91d9b1" />
                <rect x="222" y="371" width="100" height="8" rx="4" fill="#c7f7dc" />
                <rect x="222" y="389" width="115" height="8" rx="4" fill="#91d9b1" />

                {/* Moon icon — night time */}
                <motion.path
                    d="M388,155 C378,165 370,180 378,195 C392,210 414,205 422,195 C410,205 393,200 386,185 C380,172 384,160 388,155Z"
                    fill="#fff"
                    opacity="0.7"
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}