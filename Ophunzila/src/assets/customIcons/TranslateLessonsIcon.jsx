import React from "react";
import { motion } from "framer-motion";

export default function TranslateLessonsIcon({ glow = true }) {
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
                <linearGradient id="tl-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="tl-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="tl-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            {/* Background */}
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#tl-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#tl-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Left speech bubble — complex text */}
                <rect x="68" y="115" width="158" height="120" rx="24" fill="#f2fff7" filter="url(#tl-shadow)" />
                <polygon points="100,235 80,275 130,235" fill="#f2fff7" />

                {/* Dense complex lines (hard language) */}
                <rect x="92" y="140" width="110" height="7" rx="3.5" fill="#91d9b1" />
                <rect x="92" y="157" width="90" height="7" rx="3.5" fill="#c7f7dc" />
                <rect x="92" y="174" width="100" height="7" rx="3.5" fill="#91d9b1" />
                <rect x="92" y="191" width="80" height="7" rx="3.5" fill="#c7f7dc" />
                <rect x="92" y="208" width="95" height="7" rx="3.5" fill="#91d9b1" />

                {/* Alphabet symbol (complex) */}
                <text x="182" y="225" fontSize="22" fontWeight="800" fill="#16a064" opacity="0.35" fontFamily="serif">Aa</text>

                {/* Arrow in the middle — translation */}
                <motion.g
                    animate={{ x: [-4, 4, -4] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                >
                    {/* Arrow right */}
                    <path
                        d="M238,195 L288,195"
                        stroke="#fff"
                        strokeWidth="6"
                        strokeLinecap="round"
                    />
                    <polygon points="282,183 300,195 282,207" fill="#fff" />
                    {/* Arrow left */}
                    <path
                        d="M274,230 L224,230"
                        stroke="rgba(255,255,255,0.5)"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                    <polygon points="230,220 212,230 230,240" fill="rgba(255,255,255,0.5)" />
                </motion.g>

                {/* Right speech bubble — simple text */}
                <rect x="286" y="115" width="158" height="120" rx="24" fill="#fff" opacity="0.9" filter="url(#tl-shadow)" />
                <polygon points="382,235 412,275 360,235" fill="#fff" opacity="0.9" />

                {/* Simple, clean lines (easy language) */}
                <rect x="310" y="148" width="110" height="10" rx="5" fill="#16a064" opacity="0.25" />
                <rect x="310" y="172" width="80" height="10" rx="5" fill="#16a064" opacity="0.2" />
                <rect x="310" y="196" width="95" height="10" rx="5" fill="#16a064" opacity="0.25" />

                {/* Simple smiley = understood! */}
                <circle cx="400" cy="185" r="18" fill="#16a064" opacity="0.12" />
                <circle cx="394" cy="181" r="2.5" fill="#16a064" opacity="0.5" />
                <circle cx="406" cy="181" r="2.5" fill="#16a064" opacity="0.5" />
                <path d="M392,190 Q400,198 408,190" fill="none" stroke="#16a064" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />

                {/* Book at bottom — lesson source */}
                <rect x="155" y="310" width="202" height="130" rx="22" fill="#f2fff7" filter="url(#tl-shadow)" />
                <rect x="254" y="314" width="4" height="122" rx="2" fill="#91d9b1" opacity="0.4" />

                {/* Book lines left */}
                <rect x="175" y="340" width="68" height="7" rx="3.5" fill="#91d9b1" />
                <rect x="175" y="357" width="52" height="7" rx="3.5" fill="#c7f7dc" />
                <rect x="175" y="374" width="60" height="7" rx="3.5" fill="#91d9b1" />
                <rect x="175" y="391" width="48" height="7" rx="3.5" fill="#c7f7dc" />

                {/* Book lines right — simplified dots */}
                <circle cx="284" cy="343" r="5" fill="#16a064" opacity="0.3" />
                <rect x="296" y="340" width="44" height="7" rx="3.5" fill="#c7f7dc" />
                <circle cx="284" cy="367" r="5" fill="#16a064" opacity="0.3" />
                <rect x="296" y="364" width="30" height="7" rx="3.5" fill="#91d9b1" />
                <circle cx="284" cy="391" r="5" fill="#16a064" opacity="0.3" />
                <rect x="296" y="388" width="38" height="7" rx="3.5" fill="#c7f7dc" />

                {/* Magic wand / translation spark */}
                <motion.g
                    animate={{ rotate: [-8, 8, -8] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "256px 295px" }}
                >
                    <line x1="248" y1="303" x2="264" y2="287" stroke="#ffb703" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="266" cy="285" r="6" fill="#ffb703" opacity="0.85" />
                </motion.g>
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}