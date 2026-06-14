# CarbonIQ 🌱

**CarbonIQ** is a premium Carbon Footprint Awareness Platform that helps individuals track, understand, and reduce their personal carbon emissions through data-driven insights and actionable recommendations.

## ✨ Features

- **Cinematic Onboarding**: Multi-step profile setup collecting region, household size, energy tariff, and primary transport mode.
- **Real-time Footprint Calculation**: Client-side engine using regional emission factors (UK, US, EU, India) across Scope 1, 2, and 3 emissions.
- **Interactive Dashboard**: Total footprint hero metric, category breakdown (pie chart), 7-day trend (area chart), and animated category bars.
- **Smart Recommendations**: Top 5 personalised reduction suggestions with estimated annual savings and difficulty ratings.
- **Floating AI Assistant**: Gemini-powered conversational orb providing context-aware carbon reduction guidance.
- **Premium Glassmorphism UI**: Dark-mode design system with glass effects, smooth animations, and green accent palette.
- **Persistent Data**: localStorage-based persistence across sessions.

## 🚀 Tech Stack

- **Frontend**: React 19 + Vite
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Styling**: Vanilla CSS (Glassmorphic Dark Mode)
- **AI**: Google Gemini 2.0 Flash
- **Testing**: Vitest + React Testing Library
- **Server**: Express (production serving)
- **Deployment**: Google Cloud Run (Docker)

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18+)
- Google Gemini API Key (for AI assistant — optional)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file based on `.env.example`:

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | No | Google Gemini API key for the AI assistant chatbot. The rest of the app works fully without it. |
| `PORT` | No | Port for the Express production server. Defaults to `8080`. |

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=8080
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

> **Note**: The AI assistant requires the API key. The rest of the app works without it.

### Production Build

```bash
npm run build
npm start
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests once
npm test

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode (during development)
npx vitest
```

### Test Structure

| Test File | Tests | Coverage |
|---|---|---|
| `src/utils/calculator.test.js` | 18 tests | Emission calculations, regional factors, edge cases, aggregation |
| `src/utils/storage.test.js` | 7 tests | localStorage CRUD, corruption recovery, quota handling |
| `src/components/ActivityLogger.test.jsx` | 5 tests | Input validation, error display, successful submission |

### Test Configuration

- **Framework**: Vitest 4.x
- **Environment**: happy-dom
- **Setup**: `src/test/setup.js` (localStorage mock, jest-dom matchers)
- **Config**: `vite.config.js` → `test` block

## ☁️ Google Cloud Deployment

```bash
gcloud builds submit --config cloudbuild.yaml --substitutions=_PROJECT_ID=$(gcloud config get-value project)
```

## 📂 Project Structure

- `src/App.jsx` — Root component with flow management (Splash → Onboarding → Dashboard)
- `src/index.css` — Premium glassmorphic design system
- `src/components/` — UI components (SplashScreen, Onboarding, Dashboard, ActivityLogger, FootprintChart, RecommendationsPanel, AIOrb)
- `src/utils/calculator.js` — Footprint calculation engine with regional emission factors
- `src/utils/storage.js` — localStorage persistence layer
- `src/test/setup.js` — Test environment setup (localStorage mock, jest-dom)
- `shared/data/` — Emission factor datasets and recommendation templates
- `api/chat.js` — Gemini AI chat handler
- `ARCHITECTURE.md` — Complete system architecture blueprint

## 📊 Emission Factor Sources

All emission factors are sourced from peer-reviewed and government-published datasets:

| Source | Coverage | Reference |
|---|---|---|
| **DEFRA 2025** | UK Government greenhouse gas conversion factors | [gov.uk/defra](https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting) |
| **EPA 2024** | US Environmental Protection Agency emission factors | [epa.gov/ghgemissions](https://www.epa.gov/ghgemissions) |
| **IPCC AR6** | Intergovernmental Panel on Climate Change, 6th Assessment Report | [ipcc.ch/report/ar6](https://www.ipcc.ch/report/ar6/wg3/) |
| **Electricity Maps** | Real-time and historical grid carbon intensity by country | [electricitymaps.com](https://www.electricitymaps.com/) |
| **Our World in Data** | Food-specific life-cycle emission factors (Poore & Nemecek 2018) | [ourworldindata.org/food-ghg-emissions](https://ourworldindata.org/food-choice-vs-eating-local) |

## ⚖️ License

Distributed under the MIT License.

---

Built with 🌱 for a more sustainable future.
