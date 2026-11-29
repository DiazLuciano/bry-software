# Bry Software — extracted brand assets

## Source and fidelity
The horizontal logo and standalone symbol were extracted from the uploaded `bry-logo-header(2).png`, which contains a real alpha channel. Its transparent background and original antialiasing are preserved. No SVG redraw has been supplied.

The separate symbol reference is a JPEG with a checkerboard baked into its pixels, not an alpha transparency file. Therefore the symbol PNG uses the matching symbol from the uploaded full-logo PNG, where the background is genuinely transparent. This avoids gray checkerboard remnants and edge contamination.

`logo.png` and `logo-dark.png` preserve the white Bry wordmark for dark backgrounds. `logo-light.png` recolors only the Bry letters to dark navy; the symbol and SOFTWARE line are retained.

## Files
- `logo.png` — horizontal original logo, transparent background, intended for dark surfaces.
- `logo-dark.png` — alias/copy of the dark-surface logo.
- `logo-light.png` — horizontal logo for light surfaces.
- `bry-symbol.png` — standalone symbol, transparent 1024×1024.
- `bry-profile.png` — 512×512 symbol on #0B0E1C.
- `icons/favicon-16x16.png`, `favicon-32x32.png`, `favicon.ico` — browser favicons.
- `icons/apple-touch-icon.png` — 180×180 iOS home-screen icon.
- `icons/icon-192.png`, `icon-512.png` — PWA icons.
- `icons/site.webmanifest` — web app manifest.

## HTML
```html
<link rel="icon" href="/brand/icons/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/brand/icons/favicon-32x32.png">
<link rel="apple-touch-icon" href="/brand/icons/apple-touch-icon.png">
<link rel="manifest" href="/brand/icons/site.webmanifest">
<img src="/brand/logo.png" alt="Bry Software" width="320">
```

## React
```jsx
export function BrandLogo({ theme = "dark", width = 320 }) {
  const src = theme === "light"
    ? "/brand/logo-light.png"
    : "/brand/logo-dark.png";

  return <img src={src} alt="Bry Software" width={width} />;
}
```

## Important limitation
The supplied checkerboard symbol JPEG cannot provide mathematically exact original edge alpha because the checker pattern is permanently merged into the JPEG pixels. For the clean transparent symbol, this package uses the matching symbol extracted from the full logo PNG's real alpha channel. No vector files are included because a faithful SVG source was not supplied.

## Site derivatives (Bry Software landing page)

- `logo-light-web.png` / `logo-light-web-320.png` — light-surface lockups derived from `logo.png` with both the `Bry` and `SOFTWARE` lines set to `#0B0E1C`. The delivered `logo-light.png` keeps the `SOFTWARE` line white, so it is not legible on a white header. The 320px version is what the page loads.
- `logo-white-320.png` — 320px web version of `logo.png` for the footer and the OG image.
- `bry-symbol-96.png` — small symbol for the About signature and the 96px copy embedded in the hero mockup.

The full-size masters are kept for future use; the landing page only loads the 320px / 96px derivatives.
