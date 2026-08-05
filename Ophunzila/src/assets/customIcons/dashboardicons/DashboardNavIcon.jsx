import React from "react";
import { motion } from "framer-motion";

export default function DashboardNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");
    const bg = active ? "#e6fbf4" : "transparent";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* 2x2 grid of cards = dashboard */}
            <rect x="3" y="3" width="11" height="11" rx="3" fill={color} opacity={active ? 1 : 0.75} />
            <rect x="18" y="3" width="11" height="7" rx="3" fill={color} opacity={active ? 0.85 : 0.5} />
            <rect x="18" y="14" width="11" height="15" rx="3" fill={color} opacity={active ? 1 : 0.75} />
            <rect x="3" y="18" width="11" height="11" rx="3" fill={color} opacity={active ? 0.7 : 0.4} />
            {/* Mini bar chart inside big bottom-right card */}
            <rect x="20" y="21" width="2.5" height="5" rx="1" fill="#fff" opacity="0.7" />
            <rect x="24" y="18" width="2.5" height="8" rx="1" fill="#fff" opacity="0.7" />
            <rect x="22.5" y="19.5" width="2" height="6.5" rx="1" fill="#fff" opacity="0.5" />
        </svg>
    );
}