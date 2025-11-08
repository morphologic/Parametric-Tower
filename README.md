# Parametric Tower

Parametric Tower is a browser-based playground for procedural skyscraper studies. It uses Vite + TypeScript + Three.js to render stacked floor slabs that respond in real time to twist, scale, color, and height parameters exposed through a lightweight UI. The goal of v1 is to provide fast iteration on overall tower massing strategies without leaving the browser.

## Features
- Three.js scene with instanced slabs for hundreds of floors.
- Gradient controls for twist and scale with selectable easing curves.
- Slider set for height, floor count, and base radius.
- lil-gui panel with persistent presets and a quick reset.
- Gradient color picker to blend facade tones from podium to crown.

## Getting Started
1. Ensure Node.js 18+ is installed.
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
4. Open the reported localhost URL in your browser.

## Controls
- **Floors / Floor Height / Base Radius** - define the structural stack dimensions.
- **Twist Gradient** - set minimum/maximum rotation per floor and choose an easing curve.
- **Scale Gradient** - set slab scaling limits and easing for tapering effects.
- **Colors** - pick base/crown colors to drive the vertical gradient.
