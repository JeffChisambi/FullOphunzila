import React from "react";

export default function PaymentNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Card body */}
            <rect x="2" y="7" width="28" height="18" rx="4" fill={color} opacity={active ? 0.15 : 0.08} />
            <rect x="2" y="7" width="28" height="18" rx="4" stroke={color} strokeWidth="2" />
            {/* Magnetic stripe */}
            <rect x="2" y="11" width="28" height="5" fill={color} opacity={active ? 0.8 : 0.5} />
            {/* Chip */}
            <rect x="6" y="18" width="8" height="5" rx="1.5" fill={color} opacity={active ? 0.9 : 0.6} />
            <line x1="10" y1="18" x2="10" y2="23" stroke="#fff" strokeWidth="0.8" opacity="0.5" />
            <line x1="6" y1="20.5" x2="14" y2="20.5" stroke="#fff" strokeWidth="0.8" opacity="0.5" />
            {/* Graduation cap watermark — learning payment */}
            <path d="M20,20 L25,17.5 L20,15 L15,17.5Z" fill={color} opacity={active ? 0.6 : 0.35} />
            <path d="M17,18.5 L17,22 Q20,23.5 23,22 L23,18.5" fill={color} opacity={active ? 0.5 : 0.25} />
            <line x1="25" y1="17.5" x2="25" y2="20.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        </svg>
    );
}