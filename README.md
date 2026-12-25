# HIMRAKSHA — Multi-Hazard Early Warning & Decision Support

> **Signal → Threat → Action**  
> *District-scale flash-flood and landslide early warning, risk prioritization, and evacuation decision support for Himachal Pradesh.*

---

## Why HIMRAKSHA?

In mountainous regions like **Kinnaur, Himachal Pradesh**, flash floods and landslides escalate within hours—not days. District authorities and Emergency Operations Centers (EOCs) don't just need raw weather charts; they need a single operational picture that answers four critical questions in real time:

1. **Where is the risk?** — Village- and ward-level hazard scoring across flash-flood and landslide threats.
2. **How high is it & how fast is it changing?** — Live risk scores paired with rate-of-change velocity indicators.
3. **Who and what is exposed?** — Population at risk, affected area ($\text{km}^2$), and critical infrastructure (PHCs, bridges, helipads, mobile towers).
4. **What do we do next?** — Actionable evacuation routing, alert dispatch, and ground-truth verification.

---

## Key Capabilities

- **Command Center Overview (`/`)**: At-a-glance KPI strip for peak flash-flood risk, peak landslide risk, exposed population, and priority-ranked settlements, paired with an interactive hazard map and environmental trend charts.
- **Disaster EOC (`/disaster-eoc`)**: Dedicated emergency operations view for coordinated district-level response.
- **Interactive Geospatial Maps**: Multi-view Leaflet maps across [Risk Map](/risk-map), [Affected Areas](/affected-areas), [Evacuation Routing](/evacuation-routing), [Alerts](/alerts), and [Verification](/verification).
- **Risk Analysis & Trajectory (`/risk-analysis`, `/risk-trajectory`)**: Hydrological and geotechnical indicators—including soil saturation, slope angle, saturated hydraulic conductivity ($K_{\text{sat}}$), SMAP soil moisture, and 6h/24h rainfall—plus temporal risk trajectories.
- **Predictions, Verification & Model Performance (`/predictions`, `/verification`, `/model-performance`)**: Forecast tracking alongside field verification and model evaluation metrics.
- **Collapsible Command Sidebar**: Space-efficient sidebar (`collapsible="icon"`) that tucks away into a clean icon rail so operators can focus on full-width maps and EOC tables.
- **Interactive Demo Scenario Toggle**: Switch between baseline and escalated hazard scenarios to see risk scores, soil saturation, and evacuation statuses update across every view.

---

## Application Views

| Route | Module | Purpose |
|---|---|---|
| `/` | **Overview** | District-wide KPIs, priority queue, hazard map, and risk trends |
| `/disaster-eoc` | **Disaster EOC** | Emergency Operations Center coordination view |
| `/risk-map` | **Risk Map** | Spatial flash-flood and landslide risk visualization |
| `/risk-analysis` | **Risk Analysis** | Location-level hydrological & terrain breakdown |
| `/affected-areas` | **Affected Areas** | Exposed settlements, population, and critical infrastructure |
| `/risk-trajectory` | **Risk Trajectory** | Multi-horizon risk progression and trend curves |
| `/evacuation-routing` | **Evacuation Routing** | Safe corridor status and route planning |
| `/alerts` | **Alerts** | Active hazard warnings and alert management |
| `/predictions` | **Predictions** | Forward hazard forecasts |
| `/verification` | **Verification** | Field-level ground-truth verification |
| `/model-performance` | **Model Performance** | Forecasting model diagnostics and accuracy metrics |

---

## Tech Stack

- **Framework & Routing**: React 19, TypeScript, TanStack Start, TanStack Router, TanStack Query
- **Styling & UI**: Tailwind CSS v4, shadcn/ui (Radix UI primitives), Lucide React icons
- **Maps & Data Visualization**: Leaflet + React-Leaflet, Recharts
- **Tooling & Testing**: Vite, Vitest, Testing Library, ESLint, Prettier

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm** (or **Bun**)

### Run Locally

```bash
git clone https://github.com/aryabhishek077/sidebar-hideaway.git
cd sidebar-hideaway
npm install
npm run dev
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Build the production bundle |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Vitest test suite |
| `npm run lint` | Run ESLint across the project |
| `npm run format` | Format code with Prettier |

---

## Prototype Note

The current build uses a centralized scenario dataset (`src/lib/demo-data.ts`) modeled around **Kinnaur, Himachal Pradesh** (including Ralchham, Sangla, and Chitkul) so all 11 operational views, interactive maps, and scenario toggles can be explored out of the box without external API dependencies.
