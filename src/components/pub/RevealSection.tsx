"use client";
// src/components/pub/RevealSection.tsx
// Aparición suave, una sola vez. reducedMotion="user": a quien pidió menos
// movimiento no se le desplaza nada, y el HTML es el mismo en servidor y navegador.
import type { ReactNode } from "react";
import { motion, MotionConfig } from "framer-motion";

export default function RevealSection({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
