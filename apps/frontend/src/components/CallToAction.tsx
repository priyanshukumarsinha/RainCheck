"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useMounted } from "src/lib/useMounted";

export default function CallToAction() {
  // Random positions differ on the server, so they are drawn only in the browser
  const mounted = useMounted();
  const [dots] = useState(() =>
    Array.from({ length: 10 }, () => ({
      x: Math.random() * 1200,
      y: Math.random() * 600,
    }))
  );

  return (
    <section className="relative flex flex-col items-center justify-center py-20">
      <div className="absolute inset-0 overflow-hidden">
        {mounted && dots.map((dot, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 bg-amber-400/20 rounded-full"
            initial={{
              x: dot.x,
              y: dot.y,
              opacity: 0.3,
            }}
            animate={{
              y: [dot.y, dot.y + 15, dot.y],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 5 + i * 0.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <h2 className="text-4xl font-semibold bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent text-center">
        Ready to Implement Rainwater Harvesting?
      </h2>
      <p className="text-gray-400 mt-4 text-sm max-w-lg text-center">
        Get a plan with a tank size, a cost split and the steps to follow.
      </p>
      <Link href="/analysis">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="mt-6 px-8 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-black font-medium hover:from-amber-300 hover:to-emerald-300 transition-all shadow-lg hover:shadow-xl"
        >
          Begin Analysis →
        </motion.button>
      </Link>
    </section>
  );
}
