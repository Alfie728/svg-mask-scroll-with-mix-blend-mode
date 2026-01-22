"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import styles from "./MaskScrollAnimation.module.css";

export default function MaskScrollAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Text scrolls horizontally: starts off-screen right, moves left through viewport
  const textX = useTransform(
    scrollYProgress,
    [0, 1],
    ["100vw", "0vw"]
  );

  // Cross size grows - using actual dimensions instead of transform scale
  // This keeps the SVG as a true vector at every size
  const size = useTransform(
    scrollYProgress,
    [0, 1],
    ["20em", "800em"]
  );

  // Cross rotates as it scales
  const rotate = useTransform(
    scrollYProgress,
    [0, 1],
    [0, 180]
  );

  return (
    <div ref={containerRef} className={styles.scrollContainer}>
      <div className={styles.stickyWrapper}>
        {/* Layer 1: Gradient Background */}
        <div className={styles.gradientBg} />

        {/* Layer 2: Text Layer */}
        <motion.div className={styles.textLayer} style={{ x: textX }}>
          Where Different Is the Standard.
        </motion.div>

        {/* Layer 3: Cross Mask - white with cross-shaped window */}
        <motion.div
          className={styles.crossMaskContainer}
          style={{ width: size, height: size, rotate }}
        >
          <svg
            className={styles.crossSvg}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 162 162"
            overflow="visible"
          >
            <defs>
              <mask id="crossMask">
                <rect x="-5000" y="-5000" width="10162" height="10162" fill="white" />
                <path
                  d="M108 88.7c-10.8 0-19.7 8.8-19.7 19.7v47.4c0 1.9-1.5 3.4-3.4 3.4h-8.6c-1.9 0-3.4-1.5-3.4-3.4v-47.4c0-10.8-8.8-19.7-19.7-19.7H6.4c-1.9 0-3.4-1.5-3.4-3.4v-8c0-1.9 1.5-3.4 3.4-3.4h46.9c10.8 0 19.7-8.8 19.6-19.7V6.4c0-1.9 1.5-3.4 3.4-3.4H85c1.9 0 3.4 1.5 3.4 3.4v47.8c0 10.8 8.8 19.7 19.7 19.7h46.6c1.9 0 3.4 1.5 3.4 3.4v8c0 1.9-1.5 3.4-3.4 3.4H108z"
                  fill="black"
                />
              </mask>
            </defs>
            {/* White rectangle with cross-shaped hole */}
            <rect
              x="-5000"
              y="-5000"
              width="10162"
              height="10162"
              fill="white"
              mask="url(#crossMask)"
            />
            {/* Black cross shape - gradient shows through */}
            <path
              d="M108 88.7c-10.8 0-19.7 8.8-19.7 19.7v47.4c0 1.9-1.5 3.4-3.4 3.4h-8.6c-1.9 0-3.4-1.5-3.4-3.4v-47.4c0-10.8-8.8-19.7-19.7-19.7H6.4c-1.9 0-3.4-1.5-3.4-3.4v-8c0-1.9 1.5-3.4 3.4-3.4h46.9c10.8 0 19.7-8.8 19.6-19.7V6.4c0-1.9 1.5-3.4 3.4-3.4H85c1.9 0 3.4 1.5 3.4 3.4v47.8c0 10.8 8.8 19.7 19.7 19.7h46.6c1.9 0 3.4 1.5 3.4 3.4v8c0 1.9-1.5 3.4-3.4 3.4H108z"
              fill="black"
            />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
