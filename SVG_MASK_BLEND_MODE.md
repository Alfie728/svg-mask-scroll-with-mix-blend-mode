# SVG Mask with Mix-Blend-Mode

This document explains how the scroll animation achieves the "mask reveal" effect using CSS `mix-blend-mode` instead of traditional SVG masks.

## The Technique

Instead of using an actual SVG `<mask>`, this technique uses a solid background color combined with `mix-blend-mode` to create a masking effect.

### Layer Structure

```
┌─────────────────────────────────────┐
│  Layer 3: Blend Container (white)   │  ← mix-blend-mode: lighten
│  ┌─────────────────────────────────┐│
│  │     Black SVG Cross             ││  ← "hole" that reveals gradient
│  └─────────────────────────────────┘│
├─────────────────────────────────────┤
│  Layer 2: Text                      │
├─────────────────────────────────────┤
│  Layer 1: Gradient Background       │
└─────────────────────────────────────┘
```

## How Mix-Blend-Mode Works

### Source vs Backdrop

In CSS blend mode terminology:

- **Source** = The element with `mix-blend-mode` applied (blendContainer + its contents including the SVG)
- **Backdrop** = Everything already rendered underneath (gradient background, text layer)

```
┌─────────────────────────────────┐
│  Source (blendContainer)        │  ← has mix-blend-mode
│  - background-color: white      │
│  - SVG cross: black             │
├─────────────────────────────────┤
│  Backdrop (everything below)    │  ← what source blends with
│  - Text layer                   │
│  - Gradient background          │
└─────────────────────────────────┘
```

The blend calculation happens pixel by pixel:
```
final pixel = blend(source pixel, backdrop pixel)
```

### Light Mode: `mix-blend-mode: lighten`

The `lighten` blend mode compares each RGB channel and keeps the **lighter** (higher) value.

```
lighten(source, backdrop) = max(source, backdrop)
```

| Source (Blend Container) | Backdrop (Gradient) | Result |
|--------------------------|---------------------|--------|
| White (255, 255, 255) | Any color | White (white is always lightest) |
| Black (0, 0, 0) | Any color | The gradient color shows through |

**Effect:** White areas hide the gradient, black areas reveal it.

### Dark Mode: `mix-blend-mode: darken` or `multiply`

For dark mode, we invert the logic:

**`darken`** - Compares channels, keeps the darker value:
```
darken(source, backdrop) = min(source, backdrop)
```

**`multiply`** - Multiplies channels together:
```
multiply(source, backdrop) = source × backdrop
```

| Source (Blend Container) | Backdrop (Gradient) | Result |
|--------------------------|---------------------|--------|
| Black (0, 0, 0) | Any color | Black (black is always darkest) |
| White (255, 255, 255) | Any color | The gradient color shows through |

**Effect:** Black areas hide the gradient, white areas reveal it.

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
.blendContainer {
  background-color: #e5e4e0;
  mix-blend-mode: lighten;
  color: #1d1d1d; /* SVG fill via currentColor */
}
```

### Dark Mode
```css
.blendContainer {
  background-color: #1d1d1d;
  mix-blend-mode: darken;
  color: #e5e4e0; /* SVG fill via currentColor */
}
```

### SVG
```tsx
<svg>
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
style={{ width: size, height: size }}
```

Animating `width` and `height` keeps the SVG rendering as a true vector at every frame, avoiding rasterization artifacts.
