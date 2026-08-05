import React from "react";

export default function ProfileNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Avatar head */}
            <circle cx="16" cy="11" r="6" fill={color} opacity={active ? 0.9 : 0.65} />
            {/* Body / shoulders */}
            <path d="M6,28 C6,21 26,21 26,28" fill={color} opacity={active ? 0.7 : 0.45} />
            {/* Graduation cap on head */}
            <rect x="11" y="6" width="10" height="2" rx="1" fill="#fff" opacity="0.85" />
            <polygon points="16,4 11,6.5 21,6.5" fill="#fff" opacity="0.85" />
            <line x1="21" y1="6.5" x2="21" y2="9" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
            <circle cx="21" cy="9.5" r="1" fill="#fff" opacity="0.85" />
            {/* Badge / star rank */}
            <circle cx="24" cy="22" r="5" fill={color} />
            <text x="24" y="25" textAnchor="middle" fontSize="7" fill="#fff">★</text>
        </svg>
    );
}