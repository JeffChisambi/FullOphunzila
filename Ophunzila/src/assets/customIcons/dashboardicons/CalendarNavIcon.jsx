import React from "react";

export default function CalendarNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Calendar body */}
            <rect x="3" y="6" width="26" height="23" rx="4" fill={color} opacity={active ? 0.15 : 0.08} />
            <rect x="3" y="6" width="26" height="23" rx="4" stroke={color} strokeWidth="2" />
            {/* Header bar */}
            <rect x="3" y="6" width="26" height="8" rx="4" fill={color} opacity={active ? 0.9 : 0.6} />
            {/* Binding pegs */}
            <rect x="10" y="3" width="3" height="7" rx="1.5" fill={color} />
            <rect x="19" y="3" width="3" height="7" rx="1.5" fill={color} />
            {/* Day dots — study days highlighted */}
            <circle cx="10" cy="21" r="2" fill={color} opacity="0.4" />
            <circle cx="16" cy="21" r="2.5" fill={color} opacity={active ? 1 : 0.8} />
            <circle cx="22" cy="21" r="2" fill={color} opacity="0.4" />
            <circle cx="10" cy="27" r="2" fill={color} opacity="0.4" />
            <circle cx="16" cy="27" r="2" fill={color} opacity="0.4" />
            {/* Star on active day */}
            <text x="13.5" y="22.5" fontSize="5" fill="#fff">★</text>
        </svg>
    );
}