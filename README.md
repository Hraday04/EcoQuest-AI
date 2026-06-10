# EcoQuest AI 🌿

EcoQuest AI is a modern, responsive, gamified web application designed to help users track and reduce their carbon footprint through AI-generated weekly sustainability missions, points/streak tracking, and an interactive Gemini AI Coach.

---

## 🌟 Key Features

1. **Email & Guest Authentication**: Real Firebase-backed signup/login (email/password) and quick guest access.
2. **13-Question Onboarding Wizard**: Granular carbon footprint questionnaire assessing transport modes, diets, flight frequencies, appliance efficiency, recycling habits, and goals.
3. **Interactive Carbon Dashboard**: Beautiful analytics showing user footprint versus national averages and a custom SVG donut breakdown chart.
4. **Weekly Sustainability Quests**: Gamified quests targeting high-impact areas. Completing quests triggers confetti animations, extends user streaks, and updates user levels.
5. **AI Sustainability Coach**: Interactive chatbot panel trained on the user's footprint breakdown to answer questions and advice eco-habits.
6. **Local Fallback Mode**: The entire app automatically operates on `localStorage` if Firebase credentials or Gemini keys are not configured, making it 100% functional out-of-the-box.

---

## 🛠️ Technology Stack

- **Frontend Core**: React 19 + Vite + JavaScript
- **Styling**: Modern CSS variables, Glassmorphism panels, CSS grids, and responsive layouts
- **Database & Auth**: Google Firebase (Authentication & Cloud Firestore)
- **AI Engine**: Google Gemini API (`gemini-2.5-flash` model) via `@google/generative-ai`

---

## 🚀 Setup & Installation

### 1. Clone & Install Dependencies
Navigate to the project directory and run:
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file at the root of the project (`ecoquest-ai/`) and add your credentials:

```env
# Gemini API Key (Get a free key from Google AI Studio)
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration (Get these from your Firebase Project Console)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### 3. Firebase Console Setup
To use real Firebase databases and authentication:
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Under **Build ➔ Authentication**, enable **Email/Password** and **Anonymous** sign-in providers.
3. Under **Build ➔ Firestore Database**, create a database in Test Mode.
4. Add your Firebase web app config parameters to the `.env` file shown above.

---

## 💻 Running the App

### Start Development Server
Run the local dev server in hot-reloading mode:
```bash
npm run dev
```
Open **[http://localhost:5173/](http://localhost:5173/)** to preview the app.

### Build for Production
Verify compilation and create a minified bundle:
```bash
npm run build
```
The output bundle will be generated in the `dist/` directory.

---

## 📁 Project Structure

```
ecoquest-ai/
├── src/
│   ├── components/
│   │   ├── Auth.jsx        # Login, Signup, Guest authentication views
│   │   ├── Coach.jsx       # Chatbot consultant with custom markdown rendering
│   │   ├── Dashboard.jsx   # Footprint statistics and donut SVG breakdown
│   │   ├── Layout.jsx      # Navigation sidebar, badges, and settings modal
│   │   ├── Missions.jsx    # Weekly quests tracker with completion checkmarks
│   │   └── Onboarding.jsx  # Multi-step 13-question questionnaire
│   ├── context/
│   │   └── AppContext.jsx  # React state provider coordinating database saves & auth
│   ├── services/
│   │   ├── firebase.js     # Unified Firebase / localStorage fallback bridge
│   │   └── gemini.js       # Live Gemini API / local mock conversational adapter
│   ├── utils/
│   │   └── carbonCalc.js   # Footprint calculation scores mapping the 13 answers
│   ├── App.jsx             # Root routing and theme switchboard
│   ├── index.css           # Styling framework containing custom design tokens
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```
