# ExportPath AI 🌾🚢

ExportPath AI is a highly polished, full-stack phytosanitary consultant, agronomist, and logistics advisor designed for export-driven farmers in East Africa. It helps farmers stay compliant with regional and international trade regulations (such as EU bans, KEPHIS inspection standards, and GlobalG.A.P. requirements), scan active input containers for banned substances, plan export roadmaps, and chat with an expert AI consultant.

---

## 🛠️ Tech Stack & Architecture

- **Frontend & Routing:** [React 19](https://react.dev/), [Vite 8](https://vite.dev/), and [TanStack Start](https://tanstack.com/router/v1/docs/start/overview) (full-stack SSR-ready routing).
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) for high-fidelity responsive layouts, custom colorways, and sleek typography.
- **Database & Auth:** [Firebase (Firestore and Auth)](https://firebase.google.com/) for cloud synchronization, progress tracking, bookings, and user profiles.
- **Intelligence:** [Google GenAI SDK (`@google/genai`)](https://github.com/google/generative-ai-js) powered by fallback models (Gemini 2.5/1.5/2.0) for regulatory queries and pesticide bottle container scans.
- **Graph Database (Optional):** [Neo4j / AuraDB](https://neo4j.com/) for advanced compliance supply-chain query support.

---

## 🚀 Local Installation & Setup

Running this project locally is simple. Follow these step-by-step instructions:

### Prerequisites

Ensure you have the following installed on your machine:
1. **Node.js**: `v18.0.0` or higher (LTS recommended). Download from [nodejs.org](https://nodejs.org/).
2. **NPM**: `v9.0.0` or higher (automatically bundled with Node.js).

---

### Step-by-Step Guide

#### 1. Extract the Downloaded ZIP
Extract the ZIP archive downloaded from **Google AI Studio** into a folder of your choice.

```bash
cd exportpath-ai
```

#### 2. Install Dependencies
Run the package manager installation command to fetch all frontend and full-stack backend libraries:

```bash
npm install
```

#### 3. Setup Environment Variables (`.env`)
A configured `.env` file has been prepared for you. Open the `.env` file in your preferred code editor and set your personal Google Gemini API Key:

```env
GEMINI_API_KEY="YOUR_ACTUAL_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

*Note: You can generate a free Gemini API Key in seconds from [Google AI Studio](https://aistudio.google.com/).*

#### 4. Run the Development Server
Launch the application locally in development mode:

```bash
npm run dev
```

Once the server boots up, open your web browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🏗️ Production Build

To bundle the application for production deployment or preview the optimized build locally, execute:

```bash
# Compile and build the application
npm run build

# Preview the built application locally
npm run preview
```

---

## 📁 Key File Structure

- `/.env` — Environment variable configuration.
- `/requirements.txt` — Simple installation cheat-sheet.
- `/package.json` — Standard Node.js dependency and script manifests.
- `/firebase-applet-config.json` — Preloaded Firebase client configuration (works out of the box).
- `/src/routes/` — Application pages and routing tree:
  - `index.tsx` — Welcome/Landing screen.
  - `dashboard.tsx` — Primary agricultural export dashboard.
  - `assistant.tsx` — Ask AI expert phytosanitary consultant chat.
  - `scanner.tsx` — Pesticide active ingredient sensory scanner.
  - `roadmap.tsx` — Interactive compliance checklist and progress.
  - `marketplace.tsx` — Services, audits, and quarantine logistics booking.
  - `insurance.tsx` — Protection premium calculators and coverage shields.
  - `api.$.ts` — Backend routing proxies for secure database and Gemini AI generation.
