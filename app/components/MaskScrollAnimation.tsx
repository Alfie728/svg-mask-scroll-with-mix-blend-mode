"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import styles from "./MaskScrollAnimation.module.css";

export default function MaskScrollAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Text scrolls horizontally
  const textX = useTransform(scrollYProgress, [0, 1], ["70%", "0%"]);

  // Mask size grows
  const maskSize = useTransform(scrollYProgress, [0, 1], ["20em", "1000em"]);

  // Mask rotates - we rotate the masked container
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 135]);
  // Counter-rotate the content so it stays upright
  const counterRotate = useTransform(scrollYProgress, [0, 1], [0, -135]);

  return (
    <div ref={containerRef} className={styles.scrollRegion}>
      <div className={styles.viewport}>
        {/* Masked container - rotates with the mask */}
        <motion.div
          className={styles.maskedContainer}
          style={
            {
              // @ts-expect-error CSS variable
              "--mask-size": maskSize,
              rotate,
            }
          }
        >
          {/* Counter-rotate wrapper - keeps content upright */}
          <motion.div className={styles.contentWrapper} style={{ rotate: counterRotate }}>
            {/* Layer 1: Gradient */}
            <div className={styles.gradientLayer} />

            {/* Layer 2: Text */}
            <motion.div className={styles.textLayer} style={{ x: textX }}>
              Where Different Is the Standard.
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
