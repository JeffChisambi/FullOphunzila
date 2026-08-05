import React from "react";
import { motion } from "framer-motion";

export default function LearnWithOthersIcon({ glow = true }) {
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
                <linearGradient id="lw-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="lw-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="lw-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#lw-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#lw-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Center person */}
                <circle cx="256" cy="180" r="32" fill="#f2fff7" filter="url(#lw-shadow)" />
                <circle cx="256" cy="172" r="16" fill="#0c8b72" />
                <ellipse cx="256" cy="210" rx="22" ry="8" fill="#0c8b72" opacity="0.4" />
                <rect x="232" y="208" width="48" height="50" rx="16" fill="#f2fff7" />

                {/* Left person */}
                <circle cx="140" cy="260" r="28" fill="#fff" opacity="0.85" filter="url(#lw-shadow)" />
                <circle cx="140" cy="252" r="14" fill="#0c8b72" opacity="0.7" />
                <rect x="118" y="284" width="44" height="44" rx="14" fill="#fff" opacity="0.85" />

                {/* Right person */}
                <circle cx="372" cy="260" r="28" fill="#fff" opacity="0.85" filter="url(#lw-shadow)" />
                <circle cx="372" cy="252" r="14" fill="#0c8b72" opacity="0.7" />
                <rect x="350" y="284" width="44" height="44" rx="14" fill="#fff" opacity="0.85" />

                {/* Bottom-left person */}
                <circle cx="180" cy="370" r="24" fill="#fff" opacity="0.75" />
                <circle cx="180" cy="363" r="12" fill="#0c8b72" opacity="0.6" />
                <rect x="162" y="390" width="36" height="36" rx="12" fill="#fff" opacity="0.75" />

                {/* Bottom-right person */}
                <circle cx="332" cy="370" r="24" fill="#fff" opacity="0.75" />
                <circle cx="332" cy="363" r="12" fill="#0c8b72" opacity="0.6" />
                <rect x="314" y="390" width="36" height="36" rx="12" fill="#fff" opacity="0.75" />

                {/* Connection lines */}
                <line x1="232" y1="200" x2="168" y2="260" stroke="#fff" strokeWidth="3" opacity="0.35" />
                <line x1="280" y1="200" x2="344" y2="260" stroke="#fff" strokeWidth="3" opacity="0.35" />
                <line x1="150" y1="320" x2="176" y2="350" stroke="#fff" strokeWidth="3" opacity="0.25" />
                <line x1="362" y1="320" x2="338" y2="350" stroke="#fff" strokeWidth="3" opacity="0.25" />
                <line x1="205" y1="380" x2="306" y2="380" stroke="#fff" strokeWidth="2" opacity="0.2" strokeDasharray="6,4" />

                {/* Shared book in center-bottom */}
                <rect x="225" y="310" width="62" height="45" rx="10" fill="#f2fff7" filter="url(#lw-shadow)" />
                <rect x="254" y="314" width="3" height="37" rx="1" fill="#0c8b72" opacity="0.3" />
                <rect x="232" y="322" width="18" height="4" rx="2" fill="#91d9b1" />
                <rect x="232" y="330" width="14" height="4" rx="2" fill="#c7f7dc" />
                <rect x="262" y="322" width="18" height="4" rx="2" fill="#91d9b1" />
                <rect x="262" y="330" width="14" height="4" rx="2" fill="#c7f7dc" />
            </motion.g>

            {/* Path/journey arrow */}
            <motion.path
                d="M100,440 Q200,400 256,420 Q312,440 412,400"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="3"
                strokeDasharray="8,6"
                animate={{ strokeDashoffset: [0, -28] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}