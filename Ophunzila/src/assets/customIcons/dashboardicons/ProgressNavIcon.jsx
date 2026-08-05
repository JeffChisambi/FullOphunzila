import React from "react";

export default function ProgressNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Axes */}
            <line x1="4" y1="28" x2="4" y2="5" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.4" />
            <line x1="4" y1="28" x2="29" y2="28" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.4" />
            {/* Upward trend line */}
            <polyline
                points="4,26 9,21 14,18 19,13 25,7"
                stroke={color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                opacity={active ? 1 : 0.75}
            />
            {/* Area fill under line */}
            <path
                d="M4,26 9,21 14,18 19,13 25,7 25,28 4,28Z"
                fill={color}
                opacity={active ? 0.15 : 0.08}
            />
            {/* Data points */}
            <circle cx="9" cy="21" r="2" fill={color} opacity={active ? 0.8 : 0.5} />
            <circle cx="14" cy="18" r="2" fill={color} opacity={active ? 0.8 : 0.5} />
            <circle cx="19" cy="13" r="2" fill={color} opacity={active ? 0.8 : 0.5} />
            {/* Star at peak */}
            <circle cx="25" cy="7" r="3.5" fill={color} />
            <text x="25" y="9.5" textAnchor="middle" fontSize="5" fill="#fff">★</text>
        </svg>
    );
}