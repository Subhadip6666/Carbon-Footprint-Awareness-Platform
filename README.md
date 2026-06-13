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
- **Server**: Express (production serving)
- **Deployment**: Google Cloud Run (Docker)

## ☁️ Google Cloud Deployment

```bash
gcloud builds submit --config cloudbuild.yaml --substitutions=_PROJECT_ID=$(gcloud config get-value project)
```

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18+)
- Google Gemini API Key (for AI assistant)

### Installation

```bash
npm install
```

### Environment Setup

Create a `.env` file based on `.env.example`:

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

## 📂 Project Structure

- `src/App.jsx` — Root component with flow management (Splash → Onboarding → Dashboard)
- `src/index.css` — Premium glassmorphic design system
- `src/components/` — UI components (SplashScreen, Onboarding, Dashboard, ActivityLogger, FootprintChart, RecommendationsPanel, AIOrb)
- `src/utils/calculator.js` — Footprint calculation engine with regional emission factors
- `src/utils/storage.js` — localStorage persistence layer
- `shared/data/` — Emission factor datasets and recommendation templates
- `api/chat.js` — Gemini AI chat handler
- `ARCHITECTURE.md` — Complete system architecture blueprint

## 📊 Emission Factor Sources

- **DEFRA 2025** — UK Government greenhouse gas conversion factors
- **EPA 2024** — US Environmental Protection Agency
- **IPCC AR6** — Intergovernmental Panel on Climate Change
- **Electricity Maps** — Real-time grid carbon intensity

## ⚖️ License

Distributed under the MIT License.

---

Built with 🌱 for a more sustainable future.
