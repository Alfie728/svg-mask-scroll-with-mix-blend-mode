# SVG Mask with mask-image

This document explains how the scroll animation achieves the "mask reveal" effect using CSS `mask-image`.

## The Technique

This approach uses CSS `mask-image` with an inline SVG data URI. The mask defines which areas of the gradient are visible.

## Layer Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  VIEWPORT                                                       │
│  background-color: var(--white) / var(--black)                  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Layer 1: GRADIENT (gradientLayer) z-index: 1             │  │
│  │  background: linear-gradient(...)                         │  │
│  │  mask-image: url(cross.svg)                               │  │
│  │                                                           │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │                                                     │  │  │
│  │  │         ┌───────────────────┐                       │  │  │
│  │  │         │  VISIBLE AREA     │                       │  │  │
│  │  │         │  (gradient shows) │                       │  │  │
│  │  │         │        ✚          │                       │  │  │
│  │  │         └───────────────────┘                       │  │  │
│  │  │                                                     │  │  │
│  │  │         MASKED AREA (transparent → viewport bg)     │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Layer 2: TEXT (textLayer) z-index: 2                     │  │
│  │  "Where Different Is the Standard."                       │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## How mask-image Works

### Mask Luminance

In CSS masks, the **luminance** (brightness) of the mask determines visibility:

- **White (luminance = 1)** → Fully visible
- **Black (luminance = 0)** → Fully transparent
- **Gray values** → Partial transparency

```
┌─────────────────────────────────────┐
│  SVG MASK                           │
│                                     │
│  ████████    ← Black = transparent  │
│  ████  ████                         │
│  ████  ████  ← White cross = visible│
│  ████████                           │
│                                     │
└─────────────────────────────────────┘
              ↓ applied to
┌─────────────────────────────────────┐
│  GRADIENT LAYER                     │
│  Yellow → Pink → Cyan               │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  RESULT                             │
│                                     │
│  ░░░░░░░░    ← Viewport bg shows    │
│  ░░██░░░░                           │
│  ░░██░░░░    ← Gradient visible     │
│  ░░░░░░░░                           │
│                                     │
└─────────────────────────────────────┘
```

## CSS Implementation

### The Gradient Layer

```css
.gradientLayer {
  background-image: linear-gradient(
    255deg,
    var(--ob-yellow),
    var(--ob-pink) 30%,
    var(--ob-cyan) 65%,
    #e5e4e0
  );

  /* Mask with inline SVG */
  mask-image: url("data:image/svg+xml,...");
  mask-size: var(--mask-size, 20em);
  mask-repeat: no-repeat;
  mask-position: center;

  /* Safari support */
  -webkit-mask-image: url("data:image/svg+xml,...");
  -webkit-mask-size: var(--mask-size, 20em);
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
}
```

### Animating the Mask Size

```tsx
const maskSize = useTransform(scrollYProgress, [0, 1], ["20em", "1000em"]);

<motion.div
  className={styles.gradientLayer}
  style={{ "--mask-size": maskSize } as React.CSSProperties}
/>
```

### Dark Mode

```css
@media (prefers-color-scheme: dark) {
  .viewport {
    background-color: var(--black);
  }

  .gradientLayer {
    background-image: linear-gradient(
      255deg,
      var(--ob-yellow),
      var(--ob-pink) 30%,
      var(--ob-cyan) 65%,
      var(--black)
    );
  }
}
```

## Comparison with mix-blend-mode Approach

| Aspect | mask-image (this branch) | mix-blend-mode (main) |
|--------|--------------------------|----------------------|
| **Complexity** | Simpler, fewer layers | Two blend layers |
| **Body color** | Hardcoded in viewport | Auto-inherited |
| **Scaling** | May pixelate at large sizes | True vector |
| **Browser support** | Needs `-webkit-` prefix | No prefix |
| **Performance** | Lighter | Heavier (compositing) |
| **Code** | ~35 lines TSX | ~75 lines TSX |

### Potential Pixelation Issue

When `mask-size` grows to extreme values (like 1000em), the browser may rasterize the mask at a fixed resolution, causing blurry edges:

```
mask-size: 20em          mask-size: 1000em
┌─────────────┐          ┌─────────────┐
│    ████     │          │    ▓▓▒▒     │
│  ████████   │    →     │  ▒▒░░░░▒▒   │
│    ████     │          │    ▓▓▒▒     │
└─────────────┘          └─────────────┘
    crisp                   may blur
```

The mix-blend-mode approach avoids this by keeping the SVG as a true vector element that re-renders at every frame.

## File Structure

```
app/
├── components/
│   ├── MaskScrollAnimation.tsx          # Component (simpler)
│   └── MaskScrollAnimation.module.css   # Styles with mask-image
└── globals.css
```
