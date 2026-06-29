# Rekalibrasi Control Lab

An interactive **industrial process-control simulation platform** for education, PID
tuning, control-system analysis, and instrumentation engineering training. It
resembles a lightweight DCS/PLC training environment rather than a generic maths
simulator — build a loop, tune it live, inject disturbances, and measure the
response, all in the browser.

> ⚠️ **Safety disclaimer.** This simulator is intended solely for education,
> conceptual design, research, and engineering training. The generated tuning
> parameters must not be applied directly to real industrial processes without
> proper hazard analysis, field validation, process safety review, and approval
> by qualified control engineers.

![Strip chart, P&ID, and faceplate views of the PID Live Tuning Simulator](docs/preview.png)

---

## Features

- **PID Live Tuning Simulator** — P / PI / PID, MAN/AUTO, direct/reverse acting,
  live Kp/Ki/Kd, setpoint, output limits, anti-windup, derivative filter, and
  bumpless manual ⇄ auto transfer.
- **Process models** — first order, FOPDT, second order, SOPDT, integrating, and
  inverse-response plants with K, τ, θ, ζ, ωₙ and initial condition.
- **Three live views** — CRT-style strip chart (SP/PV/MV/ERR), an interactive
  P&ID block diagram with animated signal flow, and an instrument faceplate.
- **Measurement chain** — engineering units, LRV/URV span, 4–20 mA mapping,
  sensor lag, transmitter damping.
- **Disturbance & noise** — load disturbance, pulse injection, sensor noise, and
  actuator slew-rate limiting with saturation indication.
- **Performance metrics** — overshoot, rise/peak/settling time, steady-state
  error, IAE/ISE/ITAE, control effort, max PV.
- **Auto-Tuning Lab** — Ziegler–Nichols, Cohen–Coon, IMC, and Tyreus–Luyben
  (educational FOPDT approximations).
- **Industrial scenarios** — tank level, temperature, flow, pressure, heat
  exchanger, and conveyor speed presets.
- **Export** — download the full run as JSON (structured report) or CSV. The
  report architecture is ready for a future PDF exporter.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 14 (App Router, static export) + React 18 + TypeScript (strict) |
| Styling | Tailwind CSS + CSS-variable design tokens (dark/light instrument themes) |
| State | Zustand |
| Charts | Custom canvas strip chart (CRT scope) |
| Testing | Vitest + Testing Library + jsdom |
| Tooling | ESLint, Prettier |

The simulation engine lives entirely in [`src/lib/simulation`](src/lib/simulation)
and is framework-agnostic and side-effect free, so it can later be moved into a
Web Worker or a FastAPI backend without touching the UI.

---

## Getting started

Requirements: **Node.js 20+**.

```bash
npm install          # install dependencies
npm run dev          # start the dev server at http://localhost:3000
```

Then open <http://localhost:3000>. The dashboard links to the **PID Live Tuning
Simulator**; the industrial-scenario cards deep-link into the simulator with a
preset (`/simulator?scenario=temperature`).

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the static export to `out/` |
| `npm run start` | Serve a production build (non-export) |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run test` | Run the Vitest suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run format` | Format with Prettier |

---

## Deploying to GitHub Pages

The app is configured for a fully static export (`output: 'export'` in
[`next.config.mjs`](next.config.mjs)) and ships with a GitHub Actions workflow
([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

1. Push this repository to GitHub.
2. In the repo, go to **Settings → Pages** and set **Build and deployment →
   Source** to **GitHub Actions**.
3. Push to the `main` branch (or run the *Deploy to GitHub Pages* workflow
   manually from the **Actions** tab).

The workflow builds with `NEXT_PUBLIC_BASE_PATH=/<repository-name>` so all asset
URLs resolve correctly under `https://<owner>.github.io/<repo>/`, adds a
`.nojekyll` file (so the `_next` folder is served), and publishes `out/`.

**Building locally for Pages:**

```bash
NEXT_PUBLIC_BASE_PATH=/control-sim npm run build
# static site is emitted to ./out
```

For a user/organisation site (`<owner>.github.io`) served from the domain root,
leave `NEXT_PUBLIC_BASE_PATH` unset.

---

## Project structure

```
src/
├── app/                     # Next.js App Router pages
│   ├── page.tsx             # Dashboard
│   ├── simulator/page.tsx   # PID Live Tuning Simulator
│   ├── layout.tsx
│   └── globals.css          # Design tokens + component styles
├── components/
│   ├── ui/                  # Reusable primitives (Panel, Segmented, Slider…)
│   ├── dashboard/           # ScenarioSelector
│   └── simulator/           # SimulationShell, LiveChart, PIDDiagram, Faceplate…
├── hooks/useSimulationLoop.ts
├── store/useSimStore.ts     # Zustand store (config + published live state)
└── lib/
    ├── runner.ts            # Real-time loop + history buffers (no React)
    ├── report.ts            # JSON/CSV report generation
    └── simulation/          # Framework-agnostic engine
        ├── types.ts  pid.ts  plants.ts  metrics.ts
        ├── autotuning.ts  disturbances.ts  noise.ts
        ├── scenarios.ts  units.ts  engine.ts
tests/                       # Vitest unit tests for the engine
```

### Architecture notes

- **UI / logic separation.** All control maths is pure and lives in
  `lib/simulation`. The [`SimulationRunner`](src/lib/runner.ts) owns the
  real-time loop and the chart/history buffers; it publishes a throttled
  snapshot into the Zustand store so 60 fps physics never re-renders the config
  panels. The strip chart reads the runner's buffer directly in its own
  `requestAnimationFrame` loop.
- **Fixed-step integration** keeps behaviour independent of frame rate; a speed
  multiplier and time-window control the playback.

---

## Manual testing guide

1. Run `npm run dev` and open the simulator.
2. Press **Start** — PV (green) should rise toward the setpoint; SP (amber) and
   MV (cyan) trace alongside. The status lamp shows **RUNNING**.
3. Drag **Kp** up — response gets faster and more oscillatory; watch the **P**
   term and **Overshoot** metric.
4. Drag **Ki** up until you see overshoot grow — toggle **Anti-windup** and
   observe the **I** term settle.
5. Change the **Setpoint** while running — metrics re-anchor to the new step.
6. In **Disturbance & Noise**, raise **Load disturbance** or click **Inject
   pulse** and watch the loop reject it; raise **Sensor noise σ** to see
   measurement noise.
7. Lower **Actuator slew** and step the setpoint hard — the **Output saturated**
   badge and **SATURATED** lamp appear.
8. Switch the **Model** to FOPDT/SOPDT/integrating and compare responses.
9. Open the **Auto-Tuning Lab**, pick a method, and click **Apply to
   controller**.
10. Switch the centre view to **P&ID** and **Faceplate**; both update live.
11. Click **JSON** / **CSV** in **Export & Learn** to download the run.
12. Toggle the theme (top-right) — dark/light instrument themes.

Run the automated suite with `npm run test`.

---

## Future enhancements

- Control Strategy Lab (cascade, feedforward, ratio, split-range, override,
  on/off with hysteresis) wired into the P&ID builder.
- Learning Mode with interactive lessons and challenge/achievement system.
- PDF report export (the report model already supports it).
- Move the engine into a Web Worker, or back it with the planned FastAPI service.
- Optional Plotly/Recharts analysis views alongside the canvas scope.

## License

MIT
