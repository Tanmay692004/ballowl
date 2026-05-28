"use client";

import { useAssistantStore } from "@/store/assistant-store";
import { motion } from "framer-motion";

export function Orb() {
  const selectedIntent = useAssistantStore(
    (state) => state.selectedIntent
  );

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
      className={`
        relative
        flex
        h-44
        w-44
        items-center
        justify-center
        rounded-full
        transition-all
        duration-500
        ${
          selectedIntent
            ? "bg-cyan-400 shadow-[0_0_120px_rgba(34,211,238,0.35)]"
            : "bg-violet-500 shadow-[0_0_120px_rgba(124,58,237,0.35)]"
        }
      `}
    >
      {/* glow */}
      <div
        className={`absolute inset-0 rounded-full blur-3xl opacity-50 ${
          selectedIntent ? "bg-cyan-400" : "bg-violet-500"
        }`}
      />

      {/* inner gradient */}
      <div
        className={`absolute inset-2 rounded-full opacity-80 bg-gradient-to-br ${
          selectedIntent
            ? "from-cyan-300 to-cyan-500"
            : "from-violet-400 to-cyan-400"
        }`}
      />

      {/* eyes */}
      <div className="z-10 flex gap-6">
        {[0, 1].map((eye) => (
          <motion.div
            key={eye}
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
        ))}
      </div>
    </motion.div>
  );
}