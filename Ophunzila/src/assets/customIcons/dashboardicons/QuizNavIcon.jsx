import React from "react";

export default function QuizNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Answer sheet */}
            <rect x="4" y="2" width="19" height="25" rx="3" fill={color} opacity={active ? 0.12 : 0.07} />
            <rect x="4" y="2" width="19" height="25" rx="3" stroke={color} strokeWidth="2" />
            {/* Clip at top */}
            <rect x="10" y="1" width="7" height="4" rx="2" fill={color} />
            {/* Q1 — checked */}
            <rect x="8" y="10" width="5" height="5" rx="1.5" fill={color} opacity="0.9" />
            <path d="M9,12.5 L10.5,14 L13,11" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="15" y="11.5" width="6" height="2" rx="1" fill={color} opacity="0.35" />
            {/* Q2 — checked */}
            <rect x="8" y="18" width="5" height="5" rx="1.5" fill={color} opacity="0.9" />
            <path d="M9,20.5 L10.5,22 L13,19" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="15" y="19.5" width="4" height="2" rx="1" fill={color} opacity="0.35" />
            {/* Score badge */}
            <circle cx="24" cy="24" r="7" fill={color} />
            <text x="24" y="27" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">A+</text>
        </svg>
    );
}