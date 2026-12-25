# Nashit Budhwani — Interactive 3D Desk Portfolio

An interactive **Giant Engineer's Desk Playground** 3D portfolio inspired by Bruno Simon's tactile physics style. Drive a real CC0 RC monster rover across a sunlit honey-oak desk, smash giant `N-A-S-H-I-T` blocks, physically press oversized mechanical keyboard keys (including a **`SPACE ▲ LAUNCH`** spring key), kick a giant soccer ball into the goal, and explore career zones or open the print-ready 2D resume.

## Tech Stack
- **Vite 5 + React 18 + TypeScript 5**
- **Three.js + React Three Fiber + Drei**
- **`cannon-es`** rigid-body physics
- **Tailwind CSS + Lucide React**
- Local offline CC0 `.glb` assets (`public/models/`)

## Controls
| Key / Action | Effect |
| --- | --- |
| `WASD` / Arrow Keys | Drive the RC rover |
| `Shift` | Turbo boost (exhaust flames + dust puffs + camera pull-back) |
| `Space` | Bunny hop (drive onto the giant keyboard `SPACE` key for spring launch) |
| `Enter` / Click pad or billboard | Open the active career zone modal |
| `R` | Reset rover and restack `NASHIT` letters, cones, crates, and soccer ball |
| `Warp` menu | Instant teleport to Spawn, Keyboard, or any career zone |
| `2D Resume` | Open recruiter-friendly, print/PDF-ready 2D resume |

## Local Development
```bash
npm install
npm run dev
```

## Typecheck & Production Build
```bash
npx tsc --noEmit
npm run build
```

## 3D Asset Credits
All local `.glb` models in `public/models/` are **CC0 1.0 Universal** (no attribution required) from [Kenney](https://kenney.nl/):
- **Toy Car Kit** (`rover.glb`)
- **Car Kit** (`cone.glb`, `box.glb`)
- **Furniture Kit** (`laptop.glb`, `books.glb`, `plant.glb`, `speaker.glb`)
- **Food Kit** (`mug.glb`)
