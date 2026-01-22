# SVG Mask Scroll Animation - Implementation Plan

## Overview

Replicate a scroll-linked mask animation featuring:
- Light gray page background
- Colorful gradient that shows through the cross SVG shape
- Cross/plus SVG that scales up and rotates, revealing text underneath
- Black text that scrolls horizontally as it's revealed

## How the Animation Works

```
┌─────────────────────────────────────────┐
│  Page Background (light gray)           │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  Gradient Layer (full viewport)   │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │ White Container (lighten)   │  │  │
│  │  │                             │  │  │
│  │  │   Cross SVG (black fill)    │  │  │
│  │  │   → gradient shows through  │  │  │
│  │  │                             │  │  │
│  │  │   Text (black, behind cross)│  │  │
│  │  │   → revealed as cross grows │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

**The reveal effect:**
1. Cross starts small and centered, covering the text
2. As user scrolls, cross scales up (1x → 14x) and rotates
3. The cross arms move outward, revealing the text in the center
4. Text also scrolls horizontally as it's revealed

**Blend mode magic:**
- White container with `mix-blend-mode: lighten`
- Black cross shape → gradient shows through (black is darker than any gradient color)
- White areas → stay white, hiding the gradient
- Black text → also shows gradient through it

---

## Implementation Steps

### Step 1: Install motion/react

```bash
bun add motion
```

### Step 2: Create Component Structure

```
app/
├── page.tsx                    # Main scroll animation page
├── globals.css                 # Only CSS variables (colors)
└── components/
    ├── MaskScrollAnimation.tsx         # All animation logic
    └── MaskScrollAnimation.module.css  # Scoped styles via CSS modules
```

### Step 3: Implement Main Component (`MaskScrollAnimation.tsx`)

**Structure:**
```tsx
import styles from './MaskScrollAnimation.module.css';

<div className={styles.scrollContainer}>       {/* Height: 500vh */}
  <div className={styles.stickyWrapper}>       {/* position: sticky */}

    {/* Layer 1: Gradient Background */}
    <div className={styles.gradientBg} />

    {/* Layer 2: Blend Container */}
    <div className={styles.blendContainer}>     {/* mix-blend-mode: lighten */}

      {/* Text Layer (behind cross, revealed as cross scales) */}
      <motion.div className={styles.textLayer} style={{ x: textX }}>
        Where Different Is the Standard. Choose Off+Brand.
      </motion.div>

      {/* Cross SVG (scales up and rotates) */}
      <motion.div className={styles.crossWrapper} style={{ scale, rotate }}>
        <svg className={styles.crossSvg} viewBox="0 0 162 162">
          <path d="..." fill="black" />
        </svg>
      </motion.div>

    </div>
  </div>
</div>
```

**Layer stacking within blend container:**
- Text: `z-index: 1` - positioned center
- Cross: `z-index: 2` - on top of text
- As cross scales, its center opens up, revealing text underneath

### Step 4: Animation Configuration

Using `useScroll` and `useTransform` from motion/react:

```tsx
const { scrollYProgress } = useScroll();

// Text scrolls horizontally: right → left
const textX = useTransform(scrollYProgress, [0, 1], ["30vw", "-80vw"]);

// Cross scales up dramatically
const scale = useTransform(scrollYProgress, [0, 1], [1, 14]);

// Cross rotates as it scales
const rotate = useTransform(scrollYProgress, [0, 1], [0, 90]);
```

**Animation Best Practices Applied:**
- Only animating `transform` properties (translateX, scale, rotate) for GPU performance
- Using `will-change: transform` on animated elements
- Scroll-linked animations use implicit `ease-in-out` feel from direct scroll binding

### Step 5: CSS Styles

**globals.css - Only CSS variables:**
```css
:root {
  --ob-yellow: #facb0e;
  --ob-pink: #f06ba8;
  --ob-cyan: #78bae6;
}
```

**MaskScrollAnimation.module.css - Scoped styles:**
```css
.scrollContainer {
  height: 500vh;
  position: relative;
}

.stickyWrapper {
  position: sticky;
  top: 0;
  height: 100vh;
  width: 100%;
  overflow: hidden;
}

.gradientBg {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image: linear-gradient(
    255deg,
    var(--ob-yellow),
    var(--ob-pink) 30%,
    var(--ob-cyan) 65%,
    white
  );
}

.blendContainer {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  mix-blend-mode: lighten;
  background-color: white;
}

.textLayer {
  position: absolute;
  font-size: clamp(3rem, 8vw, 6rem);
  font-weight: 400;
  color: black;
  white-space: nowrap;
  will-change: transform;
  z-index: 1;
}

.crossWrapper {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: transform;
  z-index: 2;
}

.crossSvg {
  width: 10vw;
  height: 10vw;
  transform: rotate(45deg); /* Base rotation for X shape */
}
```

**Usage in component:**
```tsx
import styles from './MaskScrollAnimation.module.css';

// Use with className={styles.scrollContainer}
```

### Step 6: Cross SVG Component

Inline SVG from the reference (plus/cross shape with rounded ends):
```tsx
<svg viewBox="0 0 162 162">
  <path
    d="M108 88.7c-10.8 0-19.7 8.8-19.7 19.7v47.4c0 1.9-1.5 3.4-3.4 3.4h-8.6c-1.9 0-3.4-1.5-3.4-3.4v-47.4c0-10.8-8.8-19.7-19.7-19.7H6.4c-1.9 0-3.4-1.5-3.4-3.4v-8c0-1.9 1.5-3.4 3.4-3.4h46.9c10.8 0 19.7-8.8 19.6-19.7V6.4c0-1.9 1.5-3.4 3.4-3.4H85c1.9 0 3.4 1.5 3.4 3.4v47.8c0 10.8 8.8 19.7 19.7 19.7h46.6c1.9 0 3.4 1.5 3.4 3.4v8c0 1.9-1.5 3.4-3.4 3.4H108z"
    fill="black"
  />
</svg>
```

**Cross positioning:**
- Base rotation: 45deg (makes it appear as an X instead of +)
- Additional scroll-based rotation: 0deg → 90deg
- Centered in viewport with `position: absolute; inset: 0; margin: auto`
- Initial size: small (fits in center)
- Final size: 14x scale (arms extend far beyond viewport)

**Why the reveal works:**
The cross shape has 4 arms extending from a center point. When small, the arms cover the center where text lives. As it scales up, the arms grow outward but the center gap also grows proportionally, creating space for text to show.

---

## Animation Timeline

| Scroll Progress | Cross Scale | Cross Rotation | Text Position | Effect |
|-----------------|-------------|----------------|---------------|--------|
| 0% (top)        | 1x          | 0deg           | +30vw (right) | Cross small, covers center, text hidden |
| 25%             | 4x          | 22deg          | +10vw         | Cross growing, text starting to peek |
| 50% (middle)    | 7x          | 45deg          | -10vw         | Text clearly visible in center gap |
| 75%             | 11x         | 67deg          | -40vw         | Cross arms mostly off-screen |
| 100% (bottom)   | 14x         | 90deg          | -80vw (left)  | Cross huge, text scrolled through |

**Key insight:** The cross has a hollow center (it's a plus/cross shape). As it scales up, the "arms" of the cross move outward from center, creating more space in the middle where the text is revealed.

---

## Accessibility

**prefers-reduced-motion support:**
```tsx
const prefersReducedMotion = useReducedMotion();

// Disable scroll-linked animations for users who prefer reduced motion
const textX = useTransform(
  scrollYProgress,
  [0, 1],
  prefersReducedMotion ? ["0vw", "0vw"] : ["30vw", "-80vw"]
);
```

---

## Performance Considerations

1. **GPU-only properties:** Only animating `transform` (translate, scale, rotate) and `opacity`
2. **will-change hints:** Applied to animated elements
3. **No layout thrashing:** Sticky positioning avoids reflow
4. **Scroll-linked:** Animations tied directly to scroll, no requestAnimationFrame overhead

---

## File Changes Summary

| File | Action | Description |
|------|--------|-------------|
| `package.json` | Modify | Add `motion` dependency |
| `app/globals.css` | Modify | Add CSS variables for gradient colors |
| `app/components/MaskScrollAnimation.tsx` | Create | Main animation component |
| `app/components/MaskScrollAnimation.module.css` | Create | Scoped CSS module styles |
| `app/page.tsx` | Modify | Replace boilerplate with animation component |

---

## Testing Checklist

- [ ] Gradient displays behind content
- [ ] Text is visible through mask (gradient shows in black text)
- [ ] White areas completely hide gradient
- [ ] Text scrolls horizontally on vertical scroll
- [ ] Cross scales smoothly from 1x to 14x
- [ ] Cross rotates as it scales
- [ ] Animations are smooth at 60fps
- [ ] Reduced motion preference is respected
- [ ] Works across viewport sizes
