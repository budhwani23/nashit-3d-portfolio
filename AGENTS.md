# AGENTS.md

Always read `.context/HANDOFF.md` first before planning or modifying code.

## Project Overview
Interactive **Giant Engineer's Desk Playground** 3D portfolio for **Nashit Budhwani** (AI & Full-Stack Software Engineer), inspired by Bruno Simon's 2019 tactile physics portfolio. Visitors drive a real CC0 `.glb` RC Rover with `cannon-es` rigid-body physics across a sunlit honey-oak desk — smashing giant `N-A-S-H-I-T` blocks, physically pressing mechanical keyboard keys (with a `SPACE ▲ LAUNCH` spring!), kicking a soccer ball into a goal, and driving onto glowing career pads to inspect experience, metrics, and a print-ready 2D resume.

## Tech Stack
- Vite 5 + React 18 + TypeScript 5 (`strict: true`)
- Three.js (`0.169.0`) + `@react-three/fiber` + `@react-three/drei`
- `cannon-es` rigid-body physics
- Local CC0 `.glb` models in `public/models/` (Kenney Toy Car Kit, Car Kit, Furniture Kit, Food Kit)
- Tailwind CSS 3 + `lucide-react`

## Directory Map
- `public/models/` — Local CC0 `.glb` assets (`rover.glb`, `laptop.glb`, `mug.glb`, `books.glb`, `plant.glb`, `speaker.glb`, `cone.glb`, `box.glb`).
- `src/data/resume.ts` — Single source of truth for profile, 7 open-world `DESK_ZONES`, 15 `KEYBOARD_KEYS`, skills, and 2D resume entries.
- `src/physics/deskPhysics.ts` — `DeskPhysicsWorld` (`cannon-es` simulation, arcade rover controller, ramps, `NASHIT` letters, cones, crates, soccer ball goal detection).
- `src/utils/deskTextures.ts` — Procedural wood-grain desk, floor decals, crisp daylight billboards, mechanical keycaps, letter blocks, and soccer ball textures.
- `src/utils/sound.ts` — Optional lazy Web Audio SFX (key clack, impact thud, boing jump, zone chime, goal fanfare; muted by default).
- `src/components/desk/`
  - `DeskCanvas.tsx` — R3F `<Canvas>` wrapped in `WebGLErrorBoundary` with 2D Resume fallback.
  - `DeskScene.tsx` — Warm sunlit lighting + `useFrame` physics step + world composition.
  - `Rover.tsx` — Real `rover.glb` RC monster rover with body roll/pitch, exhaust boost flames, and dust puff pool.
  - `DeskEnvironment.tsx` — Honey-oak desk slab, walnut trim, cutting mat, painted floor decals, ramps, giant CC0 props (`mug`, `laptop`, `books`, `plant`, `speaker`), monitor/bridge/RAG orbs/servers/goal.
  - `MechanicalKeyboard.tsx` — Physically pressable oversized skill keys + `SPACE` spring launcher.
  - `PhysicsProps.tsx` — Dynamic `cannon-es` synced meshes (`N-A-S-H-I-T`, `cone.glb`, `box.glb`, soccer ball).
  - `CareerZones.tsx` — 7 glowing flush trigger pads + crisp daylight billboards.
  - `DeskCamera.tsx` — High-angle sunlit chase camera with boost pull-back and impact shake.
- `src/components/hud/`
  - `GameHud.tsx` — Minimal frosted pills (`NB`, `Warp`, `Reset`, `Sound`, `2D Resume`, zone prompt, mobile touch controls).
  - `ZoneModal.tsx` — Warm daylight detail modal opened via `ENTER`, pad click, or billboard click.
  - `ResumeModal.tsx` — Print/PDF-ready 2D resume (`@media print` styled).

## Commands
- Dev server: `npm run dev`
- Typecheck: `npm run typecheck` (or `npx tsc --noEmit`)
- Production build: `npm run build`
- Preview build: `npm run preview`

## Key Constraints
- Keep `.glb` models cloned (`scene.clone(true)`) whenever mounted multiple times.
- Never mount remote `.glb` or font URLs inside Drei `<Text>`; keep assets offline in `public/models/` and text on HTML5 `CanvasTexture`.
- Keep all physics & frame sync inside `useFrame` refs (zero per-frame React `setState`).
