"use client";

import { motion } from "framer-motion";

export function Orb() {
  return (
    <motion.div
      animate={{
        y: [0, -15, 0],
        scale: [1, 1.03, 1],
      }}
      transition={{
        duration: 5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="relative flex h-44 w-44 items-center justify-center rounded-full bg-violet-500"
    >
      {/* glow */}
      <div className="absolute inset-0 rounded-full bg-violet-500 opacity-50 blur-3xl" />

      {/* inner gradient */}
      <div className="absolute inset-2 rounded-full bg-gradient-to-br from-violet-400 to-cyan-400 opacity-80" />

      {/* eyes */}
      <div className="z-10 flex gap-6">
        <motion.div
          animate={{
            scaleY: [1, 0.2, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatDelay: 3,
          }}
          className="h-5 w-5 rounded-full bg-black"
        />

        <motion.div
          animate={{
            scaleY: [1, 0.2, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatDelay: 3,
          }}
          className="h-5 w-5 rounded-full bg-black"
        />
      </div>
    </motion.div>
  );
}