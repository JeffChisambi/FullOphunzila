import React from "react";

export default function DiscussNavIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Main chat bubble */}
            <rect x="2" y="3" width="20" height="15" rx="4" fill={color} opacity={active ? 0.9 : 0.65} />
            {/* Tail */}
            <polygon points="6,18 3,24 11,18" fill={color} opacity={active ? 0.9 : 0.65} />
            {/* Message dots */}
            <circle cx="8" cy="10.5" r="1.8" fill="#fff" opacity="0.9" />
            <circle cx="13" cy="10.5" r="1.8" fill="#fff" opacity="0.9" />
            <circle cx="18" cy="10.5" r="1.8" fill="#fff" opacity="0.9" />
            {/* Reply bubble — overlapping, offset */}
            <rect x="12" y="14" width="18" height="13" rx="4" fill={color} opacity={active ? 0.55 : 0.35} />
            <polygon points="26,27 30,32 22,27" fill={color} opacity={active ? 0.55 : 0.35} />
            {/* Reply lines */}
            <rect x="15" y="18" width="9" height="2" rx="1" fill="#fff" opacity="0.7" />
            <rect x="15" y="22" width="6" height="2" rx="1" fill="#fff" opacity="0.5" />
        </svg>
    );
}