import React from "react";
import { motion } from "framer-motion";

export default function QuizzesProgressIcon({ glow = true }) {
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
                <linearGradient id="qp-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="qp-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="qp-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#qp-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#qp-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Checklist card */}
                <rect x="110" y="95" width="200" height="260" rx="24" fill="#0c8b72" opacity="0.4" filter="url(#qp-shadow)" transform="translate(6,6)" />
                <rect x="110" y="95" width="200" height="260" rx="24" fill="#f2fff7" filter="url(#qp-shadow)" />

                {/* Clip */}
                <rect x="180" y="76" width="60" height="30" rx="10" fill="#0c8b72" />

                {/* Quiz items */}
                {[0, 1, 2, 3].map((i) => (
                    <g key={i}>
                        {/* Checkbox */}
                        <rect
                            x="135"
                            y={130 + i * 48}
                            width="24"
                            height="24"
                            rx="6"
                            fill={i < 3 ? "#0c8b72" : "none"}
                            stroke="#0c8b72"
                            strokeWidth="2"
                        />
                        {i < 3 && (
                            <path
                                d={`M${141},${142 + i * 48} L${147},${148 + i * 48} L${155},${138 + i * 48}`}
                                fill="none"
                                stroke="#fff"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        )}
                        {/* Line */}
                        <rect
                            x="172"
                            y={136 + i * 48}
                            width={100 - i * 10}
                            height="8"
                            rx="4"
                            fill={i < 3 ? "#91d9b1" : "#c7f7dc"}
                        />
                    </g>
                ))}
            </motion.g>

            {/* Progress circle */}
            <motion.g
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
                <circle cx="380" cy="320" r="68" fill="#f2fff7" filter="url(#qp-shadow)" />
                <circle cx="380" cy="320" r="52" fill="none" stroke="#c7f7dc" strokeWidth="12" />
                <motion.circle
                    cx="380"
                    cy="320"
                    r="52"
                    fill="none"
                    stroke="#0c8b72"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray="327"
                    initial={{ strokeDashoffset: 327 }}
                    animate={{ strokeDashoffset: 82 }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    transform="rotate(-90,380,320)"
                />
                <text x="380" y="328" textAnchor="middle" fontSize="26" fontWeight="800" fill="#0c8b72">75%</text>
            </motion.g>

            {/* Star */}
            <motion.g
                animate={{ rotate: [-5, 5, -5], y: [-2, 2, -2] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
                <polygon
                    points="380,170 390,198 420,200 396,218 404,248 380,230 356,248 364,218 340,200 370,198"
                    fill="#61f0a8"
                    opacity="0.9"
                />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}