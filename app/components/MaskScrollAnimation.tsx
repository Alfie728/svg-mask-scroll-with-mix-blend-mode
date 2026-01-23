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
  const textX = useTransform(
    scrollYProgress,
    [0, 1],
    ["70%", "0%"]
  );

  // Cross size grows
  const size = useTransform(
    scrollYProgress,
    [0, 1],
    ["20em", "1000em"]
  );

  // Cross rotates as it scales
  const rotate = useTransform(
    scrollYProgress,
    [0, 1],
    [0, 135]
  );

  return (
    <section className={styles.blendBoundary}>
      <div ref={containerRef} className={styles.scrollRegion}>
        <div className={styles.viewport}>
          {/* Layer 1: Gradient Background */}
          <div className={styles.gradientLayer} />

          {/* Layer 2: Scrolling Text */}
          <motion.div className={styles.textLayer} style={{ x: textX }}>
            Where Different Is the Standard.
          </motion.div>

          {/* Layer 3: Mask Overlay - blends to reveal gradient through shape */}
          <div className={styles.maskOverlay}>
            <motion.div
              className={styles.maskScaler}
              style={{ width: size, height: size, rotate }}
            >
              <svg
                className={styles.maskSvg}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 162 162"
              >
                <path
                  d="M108 88.7c-10.8 0-19.7 8.8-19.7 19.7v47.4c0 1.9-1.5 3.4-3.4 3.4h-8.6c-1.9 0-3.4-1.5-3.4-3.4v-47.4c0-10.8-8.8-19.7-19.7-19.7H6.4c-1.9 0-3.4-1.5-3.4-3.4v-8c0-1.9 1.5-3.4 3.4-3.4h46.9c10.8 0 19.7-8.8 19.6-19.7V6.4c0-1.9 1.5-3.4 3.4-3.4H85c1.9 0 3.4 1.5 3.4 3.4v47.8c0 10.8 8.8 19.7 19.7 19.7h46.6c1.9 0 3.4 1.5 3.4 3.4v8c0 1.9-1.5 3.4-3.4 3.4H108z"
                  fill="currentColor"
                  fillRule="evenodd"
                  clipRule="evenodd"
                />
              </svg>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
