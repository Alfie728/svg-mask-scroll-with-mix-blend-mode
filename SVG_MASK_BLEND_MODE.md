# SVG Mask with Mix-Blend-Mode

This document explains how the scroll animation achieves the "mask reveal" effect using CSS `mix-blend-mode` instead of traditional SVG masks.

## The Technique

Instead of using an actual SVG `<mask>`, this technique uses a solid background color combined with `mix-blend-mode` to create a masking effect. A second outer blend layer ensures the mask color matches the body background.

## Layer Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  BODY                                                           │
│  background-color: #e5e4e0 (light) / #1d1d1d (dark)            │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  BLEND BOUNDARY (blendBoundary)                           │  │
│  │  mix-blend-mode: darken (light) / lighten (dark)         │  │
│  │                                                           │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │  VIEWPORT (viewport)                                │  │  │
│  │  │                                                     │  │  │
│  │  │  ┌───────────────────────────────────────────────┐  │  │  │
│  │  │  │  Layer 1: GRADIENT (gradientLayer) z-index: 1 │  │  │  │
│  │  │  │  Yellow → Pink → Cyan → Cream/Black           │  │  │  │
│  │  │  └───────────────────────────────────────────────┘  │  │  │
│  │  │                                                     │  │  │
│  │  │  ┌───────────────────────────────────────────────┐  │  │  │
│  │  │  │  Layer 2: TEXT (textLayer) z-index: 2         │  │  │  │
│  │  │  │  "Where Different Is the Standard."           │  │  │  │
│  │  │  └───────────────────────────────────────────────┘  │  │  │
│  │  │                                                     │  │  │
│  │  │  ┌───────────────────────────────────────────────┐  │  │  │
│  │  │  │  Layer 3: MASK OVERLAY (maskOverlay) z-index:3│  │  │  │
│  │  │  │  bg: white / black                            │  │  │  │
│  │  │  │  mix-blend-mode: lighten / darken             │  │  │  │
│  │  │  │                                               │  │  │  │
│  │  │  │      ┌─────────────────────────────┐          │  │  │  │
│  │  │  │      │  SVG CROSS (maskSvg)        │          │  │  │  │
│  │  │  │      │  fill: black / white        │          │  │  │  │
│  │  │  │      └─────────────────────────────┘          │  │  │  │
│  │  │  └───────────────────────────────────────────────┘  │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## How Mix-Blend-Mode Works

### Source vs Backdrop

In CSS blend mode terminology:

- **Source** = The element with `mix-blend-mode` applied
- **Backdrop** = Everything already rendered underneath

The blend calculation happens pixel by pixel:
```
final pixel = blend(source pixel, backdrop pixel)
```

### Two-Stage Blending

This technique uses **two blend layers** working together:

1. **Inner blend (maskOverlay)**: Reveals the gradient through the SVG shape
2. **Outer blend (blendBoundary)**: Converts white/black → body background color

## Light Mode Calculation

### Stage 1: maskOverlay blends with gradient (`mix-blend-mode: lighten`)

```
lighten(source, backdrop) = max(source, backdrop)

┌─────────────────────────────────────┐
│  MASK OVERLAY (white #FFFFFF)       │  ← Source
│         ┌───────────┐               │
│         │ SVG BLACK │               │
│         │  #000000  │               │
│         └───────────┘               │
└─────────────────────────────────────┘
              ↓ lighten
┌─────────────────────────────────────┐
│  GRADIENT + TEXT                    │  ← Backdrop
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  RESULT                             │
│  ┌─────────────────────────────────┐│
│  │ WHITE    ┌───────────┐  WHITE   ││  max(white, gradient) = WHITE
│  │ #FFFFFF  │ GRADIENT  │  #FFFFFF ││  max(black, gradient) = GRADIENT
│  │          │ SHOWS     │          ││
│  │          └───────────┘          ││
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘
```

| Source (maskOverlay) | Backdrop (Gradient) | Result |
|----------------------|---------------------|--------|
| White (255, 255, 255) | Any color | White (white is always lightest) |
| Black (0, 0, 0) | Any color | Gradient shows through |

### Stage 2: blendBoundary blends with body (`mix-blend-mode: darken`)

```
darken(source, backdrop) = min(source, backdrop)

┌─────────────────────────────────────┐
│  SECTION RESULT (from Stage 1)      │  ← Source
│  White areas + Gradient in cross    │
└─────────────────────────────────────┘
              ↓ darken
┌─────────────────────────────────────┐
│  BODY BACKGROUND                    │  ← Backdrop
│  #e5e4e0 (cream)                    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  FINAL RESULT                       │
│  ┌─────────────────────────────────┐│
│  │ CREAM    ┌───────────┐  CREAM   ││  min(white, cream) = CREAM
│  │ #e5e4e0  │ GRADIENT  │  #e5e4e0 ││  min(gradient, cream) = varies
│  │          │ SHOWS     │          ││
│  │          └───────────┘          ││
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘
```

**The magic:** `darken` converts white (#FFFFFF) → body's cream (#e5e4e0) because cream is darker than white.

## Dark Mode Calculation

### Stage 1: maskOverlay blends with gradient (`mix-blend-mode: darken`)

```
darken(source, backdrop) = min(source, backdrop)

Black bg (#000000) + White SVG (#FFFFFF)
              ↓ darken with gradient

min(black, gradient) = BLACK (hides gradient)
min(white, gradient) = GRADIENT (shows through)
```

### Stage 2: blendBoundary blends with body (`mix-blend-mode: lighten`)

```
lighten(source, backdrop) = max(source, backdrop)

Section result + Body (#1d1d1d)
              ↓

max(black, #1d1d1d) = #1d1d1d (body color!)
max(gradient, #1d1d1d) = gradient (shows through)
```

## Summary Table

| Mode | maskOverlay | blendBoundary | Effect |
|------|-------------|---------------|--------|
| Light | `lighten` + white bg | `darken` | White → Body cream |
| Dark | `darken` + black bg | `lighten` | Black → Body dark |

The `blendBoundary` acts as a "color pass-through" that replaces the solid white/black masking color with the actual body background color.

## Why Not Use SVG Masks?

Traditional SVG masks (`<mask>`) have a drawback: when scaled to large sizes, they can become **pixelated**. This happens because:

1. SVG masks are rasterized at a certain resolution
2. Scaling up reveals the rasterization artifacts
3. Browser implementations vary in quality

The `mix-blend-mode` approach keeps everything as **true vector graphics**:
- The SVG scales infinitely without pixelation
- The blend calculation happens per-pixel at render time
- No rasterization artifacts

## CSS Implementation

### Light Mode
```css
.blendBoundary {
  mix-blend-mode: darken;
}

.maskOverlay {
  background-color: white;
  mix-blend-mode: lighten;
  color: var(--black); /* SVG fill via currentColor */
}
```

### Dark Mode
```css
.blendBoundary {
  mix-blend-mode: lighten;
}

.maskOverlay {
  background-color: black;
  mix-blend-mode: darken;
  color: var(--white); /* SVG fill via currentColor */
}
```

### SVG
```tsx
<svg className={styles.maskSvg}>
  <path fill="currentColor" ... />
</svg>
```

Using `currentColor` allows the SVG fill to inherit from CSS, making theme switching seamless.

## Animation Performance

### Animating Size vs Transform

**Transform scale (pixelation risk):**
```tsx
// Can cause pixelation at large scales
style={{ transform: `scale(${scale})` }}
```

**Width/Height (true vector):**
```tsx
// Keeps SVG as true vector at any size
<motion.div
  className={styles.maskScaler}
  style={{ width: size, height: size, rotate }}
>
```

Animating `width` and `height` keeps the SVG rendering as a true vector at every frame, avoiding rasterization artifacts.
