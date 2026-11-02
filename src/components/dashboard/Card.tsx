"use client";

import React, { ReactNode } from "react";
import { motion } from "framer-motion";

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: string;
  borderRadius?: string;
  width?: string;
  height?: string;
  gap?: string;
}

export default function Card({
  children,
  className = "",
  padding = "p-6",
  borderRadius = "rounded-xl",
  width = "w-full",
  height = "",
  gap = "",
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      whileHover={{
        boxShadow:
          "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)",
        transition: { duration: 0.2 },
      }}
      className={`
				border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-xs
				${width} ${height} ${padding} ${borderRadius} ${gap} ${className}
			`}
    >
      {children}
    </motion.div>
  );
}
