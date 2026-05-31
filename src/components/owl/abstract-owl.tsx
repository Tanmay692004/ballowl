"use client";

import { motion } from "framer-motion";

export function AbstractOwl() {
  return (
    <motion.div
      aria-hidden="true"
      animate={{
        y: [0, -8, 0],
        scale: [1, 1.015, 1],
      }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="relative mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center"
    >
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(125,211,252,0.22),transparent_62%)] blur-2xl" />
      <svg
        viewBox="0 0 320 320"
        className="relative h-full w-full drop-shadow-[0_24px_70px_rgba(8,15,35,0.55)]"
        role="img"
        aria-label="Abstract owl emblem"
      >
        <defs>
          <linearGradient id="owl-body" x1="50%" x2="50%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#d9f0ff" />
            <stop offset="45%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="owl-wing" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <radialGradient id="owl-eye" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#bae6fd" />
          </radialGradient>
          <filter id="owl-soft-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0.07  0 0 1 0 0.18  0 0 0 0.6 0"
            />
          </filter>
        </defs>

        <motion.g
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          filter="url(#owl-soft-glow)"
        >
          <path
            d="M160 36C118 36 84 66 78 106c-3 22 4 45 18 62 13 16 30 26 44 30 7 2 13 6 20 6s13-4 20-6c14-4 31-14 44-30 14-17 21-40 18-62-6-40-40-70-82-70Z"
            fill="url(#owl-body)"
            opacity="0.18"
          />
        </motion.g>

        <g>
          <path
            d="M160 52c-44 0-80 31-86 74-4 28 7 58 30 80 19 19 44 30 56 33 12-3 37-14 56-33 23-22 34-52 30-80-6-43-42-74-86-74Z"
            fill="url(#owl-body)"
          />

          <path
            d="M104 100c-18 12-29 34-28 58 2 21 13 39 30 52 10 7 20 11 31 14-15-18-23-41-23-69 0-21 3-39 10-55Z"
            fill="url(#owl-wing)"
            opacity="0.82"
          />

          <path
            d="M216 100c7 16 10 34 10 55 0 28-8 51-23 69 11-3 21-7 31-14 17-13 28-31 30-52 1-24-10-46-28-58Z"
            fill="url(#owl-wing)"
            opacity="0.82"
          />

          <path
            d="M131 122c11-20 24-30 29-32 5 2 18 12 29 32-10 4-20 10-29 18-9-8-19-14-29-18Z"
            fill="#e0f2fe"
            opacity="0.92"
          />
          <path
            d="M131 122c11-20 24-30 29-32 5 2 18 12 29 32-10 4-20 10-29 18-9-8-19-14-29-18Z"
            fill="none"
            stroke="#f8fbff"
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />

          <circle cx="134" cy="152" r="18" fill="url(#owl-eye)" />
          <circle cx="186" cy="152" r="18" fill="url(#owl-eye)" />
          <circle cx="134" cy="152" r="7" fill="#0f172a" />
          <circle cx="186" cy="152" r="7" fill="#0f172a" />
          <circle cx="131" cy="147" r="2.5" fill="#ffffff" opacity="0.9" />
          <circle cx="183" cy="147" r="2.5" fill="#ffffff" opacity="0.9" />

          <path
            d="M160 166c-8 0-14 6-14 14 0 10 6 18 14 24 8-6 14-14 14-24 0-8-6-14-14-14Z"
            fill="#eff6ff"
          />

          <path
            d="M123 196c12 11 25 17 37 17s25-6 37-17"
            fill="none"
            stroke="#dbeafe"
            strokeLinecap="round"
            strokeWidth="8"
            opacity="0.72"
          />

          <path
            d="M160 248c-28 0-52-10-72-29 17-3 31-10 43-21 8 6 19 9 29 9s21-3 29-9c12 11 26 18 43 21-20 19-44 29-72 29Z"
            fill="#1d4ed8"
            opacity="0.9"
          />

          <path
            d="M160 248c-28 0-52-10-72-29 17-3 31-10 43-21 8 6 19 9 29 9s21-3 29-9c12 11 26 18 43 21-20 19-44 29-72 29Z"
            fill="none"
            stroke="#bfdbfe"
            strokeLinecap="round"
            strokeWidth="1.4"
            opacity="0.5"
          />
        </g>
      </svg>
    </motion.div>
  );
}