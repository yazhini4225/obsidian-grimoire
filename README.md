# 🌙 The Obsidian Grimoire

The **Obsidian Grimoire** is an AI-powered mystical dream journal designed to help users record sleep logs, explore subconscious symbols, and receive guidance from the **Astral Oracle** (powered by Gemini and OpenAI). It is built with a responsive glassmorphism theme, dynamic animations, and integrated cloud synchronization.

---

## 🌟 Key Features

- **Grimoire Journal**: Scribe, edit, and delete sleep records. Filter by dream types (Normal, Lucid, Nightmare, Premonition, Astral Flight) and search entries instantly.
- **Subconscious Insights**: Dashboard tallying total dreams scribed, average dream control (lucidity), dream feeling index (mood), and top subconscious symbols.
- **Astral Oracle**: Consult a multi-provider AI interpreter (with support for Google Gemini AI and OpenAI GPT) to decipher the spiritual and psychological secrets of your dreams.
- **Scrolls Library**: Read curated educational articles about sleep science, dream control, and modern lucidity techniques.
- **Google Firebase Integration**: Secure cloud storage in Firestore for synchronized cross-device access, with Firebase Auth handles user registration, logins, and password resets.
- **Local Sandbox Mode**: Automatic fallback to local browser storage (`localStorage`) if Firebase environmental variables are left unconfigured, enabling local testing.
- **Text Export**: Export your entire journals in a beautifully formatted text scroll (`.txt`) file.

---

## 🛠️ Technology Stack

- **Core**: React.js + Vite.js
- **Styling**: Vanilla CSS (CSS Variables, Glassmorphism, CSS Grids, custom inputs/sliders)
- **Database & Auth**: Google Firebase (Cloud Firestore & Firebase Authentication)
- **Icons**: Lucide React
- **API Services**: Google AI SDK (Gemini) & OpenAI API

---

## 🔒 Security & Privacy

Privacy is handled entirely at the database level by **Firestore Security Rules**:
- **Row-Level Security**: Users can only query, read, and write to their own documents. The Firestore security rules ensure that `resource.data.userKey == request.auth.token.email`.
- **Transit & Rest Encryption**: Data is encrypted over HTTPS (SSL) when communicating with Firestore, and Google Firestore automatically encrypts all database records at rest on their servers.

---

## 🚀 Local Setup & Installation

Follow these steps to run the Obsidian Grimoire on your local machine:

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/obsidian-grimoire.git

# Navigate into the project folder
cd obsidian-grimoire

# Install packages
npm install
```

### 2. Configure Environment Variables
Create a file named `.env` in the root directory and populate it with your Firebase and AI API keys:

```ini
# Google Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# AI Providers (Optional - For Oracle Chat Interpretations)
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_OPENAI_API_KEY=your_openai_api_key
```

### 3. Run the Development Server
```bash
# Start Vite local development server
npm run dev
```
Open **[http://localhost:5173/](http://localhost:5173/)** in your browser to view your grimoire.

### 4. Build for Production
```bash
# Build production bundle
npm run build
```
The optimized bundle will be created inside the `/dist` directory, ready to deploy.
