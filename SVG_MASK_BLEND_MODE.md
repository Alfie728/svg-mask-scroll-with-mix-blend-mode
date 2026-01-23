# SVG Mask Techniques Comparison

This document compares two approaches for creating animated mask reveal effects: `mix-blend-mode` and `mask-image`.

## Quick Summary

| Aspect | mask-image | mix-blend-mode |
|--------|------------|----------------|
| Code complexity | Simpler | More complex (2 blend layers) |
| Rotation | Requires counter-rotate hack | Native SVG rotation |
| Large screens | Slower | Faster |
| Small screens | Comparable or faster | Comparable |
| Edge quality | Crisp | Crisp |
| Body color | Hardcoded | Auto-inherited |

**Recommendation:** Use `mix-blend-mode` for large viewports, `mask-image` for simpler use cases or mobile-first designs.

---

## Approach 1: mix-blend-mode

Uses blend modes to create a masking effect with two layers working together.

### Layer Structure

```
BODY (background: cream/dark)
└── BLEND BOUNDARY (mix-blend-mode: darken/lighten)
    └── VIEWPORT
        ├── Layer 1: GRADIENT
        ├── Layer 2: TEXT
        └── Layer 3: MASK OVERLAY (mix-blend-mode: lighten/darken)
            └── SVG CROSS
```

### How It Works

**Two-stage blending:**

1. **Inner blend (maskOverlay)** — Reveals gradient through SVG shape
2. **Outer blend (blendBoundary)** — Converts white/black → body background color

### Light Mode Calculation

**Stage 1: maskOverlay blends with gradient (`mix-blend-mode: lighten`)**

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

**Stage 2: blendBoundary blends with body (`mix-blend-mode: darken`)**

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

### Dark Mode Calculation

**Stage 1: maskOverlay (`mix-blend-mode: darken`)**

```
darken(source, backdrop) = min(source, backdrop)

Black bg (#000000) + White SVG (#FFFFFF)
              ↓ darken with gradient

min(black, gradient) = BLACK (hides gradient)
min(white, gradient) = GRADIENT (shows through)
```

**Stage 2: blendBoundary (`mix-blend-mode: lighten`)**

```
lighten(source, backdrop) = max(source, backdrop)

Section result + Body (#1d1d1d)
              ↓

max(black, #1d1d1d) = #1d1d1d (body color!)
max(gradient, #1d1d1d) = gradient (shows through)
```

### Summary

| Mode | maskOverlay | blendBoundary | Effect |
|------|-------------|---------------|--------|
| Light | `lighten` + white bg | `darken` | White → Body cream |
| Dark | `darken` + black bg | `lighten` | Black → Body dark |

### CSS

```css
/* Light mode */
.blendBoundary { mix-blend-mode: darken; }
.maskOverlay {
  background-color: white;
  mix-blend-mode: lighten;
}

/* Dark mode */
.blendBoundary { mix-blend-mode: lighten; }
.maskOverlay {
  background-color: black;
  mix-blend-mode: darken;
}
```

### Animation

```tsx
<motion.div style={{ width: size, height: size, rotate }}>
  <svg>...</svg>
</motion.div>
```

Animating `width`/`height` keeps SVG as true vector at every frame.

---

## Approach 2: mask-image

Uses CSS `mask-image` with an SVG data URI.

### Layer Structure

```
VIEWPORT (background: cream/dark)
└── MASKED CONTAINER (mask-image: url(cross.svg), rotates)
    └── CONTENT WRAPPER (counter-rotates)
        ├── GRADIENT
        └── TEXT
```

### How It Works

The SVG defines mask luminance:
- White = visible
- Black = transparent

```css
.maskedContainer {
  mask-image: url("data:image/svg+xml,...");
  mask-size: var(--mask-size);
}
```

### The Rotation Problem

`mask-image` can't rotate independently from content. Workaround:

```tsx
<motion.div style={{ rotate }}>           {/* Rotate mask */}
  <motion.div style={{ rotate: -rotate }}> {/* Counter-rotate content */}
    ...
  </motion.div>
</motion.div>
```

---

## Performance Analysis

Both approaches trigger repaints. The difference is **repaint cost per frame**.

### Why mix-blend-mode is faster on large screens

| Factor | mask-image | mix-blend-mode |
|--------|------------|----------------|
| Math per pixel | SVG rasterization + alpha extraction | Simple `max()`/`min()` comparison |
| Animated elements | 2 rotations + mask-size | 1 rotation + width/height |
| Repaint area | 150vmax × 150vmax | SVG element only |

### Why mask-image can be faster on small screens

- Smaller pixel area = lower rasterization cost
- The 150vmax container is smaller in absolute pixels
- Simpler DOM structure (no blend layers)

### What about transform: scale?

| Approach | Performance | Edge Quality |
|----------|-------------|--------------|
| `mask-size` animation | Slow | Crisp |
| `transform: scale` | Fast | **Pixelated** |
| `mix-blend-mode` + width/height | Fast | Crisp |

`transform: scale` rasterizes the mask once, then scales the bitmap — causing pixelation at large sizes.

### How to Test

1. Enable Paint Flashing: DevTools → Rendering → Paint flashing
2. Use Performance panel to compare frame times
3. Use react-scan or similar for real-time FPS monitoring

---

## When to Use Which

**Use `mix-blend-mode` when:**
- Large viewport sizes (desktop)
- Need body color auto-inheritance
- Want native SVG rotation without hacks

**Use `mask-image` when:**
- Smaller viewport sizes (mobile)
- Simpler codebase is priority
- No rotation needed, or rotation hack is acceptable
- Body background color is fixed/known
