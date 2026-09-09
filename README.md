<div align="center">

<h1>✦ TASKFLOW</h1>

<p><strong>Premium AI-Powered To-Do App — Built with Vanilla HTML, CSS & JavaScript</strong></p>

<p>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white"/>
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black"/>
  <img src="https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white"/>
</p>

<p>
  <img src="https://img.shields.io/badge/Status-Live-brightgreen?style=flat-square"/>
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square"/>
  <img src="https://img.shields.io/badge/Version-1.0.0-purple?style=flat-square"/>
</p>

</div>

---

## 🌟 Overview

**Taskflow** is a fully-featured, single-page to-do application that combines a beautiful glassmorphism UI with a built-in AI assistant powered by **Google Gemini 2.0 Flash**. No frameworks, no build tools — just clean Vanilla JavaScript that works straight in the browser.

> 💬 Chat with your tasks. Get smart insights. Stay productive.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Chatbot** | Floating Gemini-powered assistant that analyzes your tasks and gives personalized advice |
| 🌐 **Bilingual AI** | Chat in Bengali or English — AI responds in the same language |
| 📊 **Live Pie Chart** | Animated SVG donut chart showing task breakdown by status & priority |
| 📈 **Progress Tracker** | Real-time progress bar with percentage and remaining count |
| 🔴 **Priority Levels** | Tag tasks as High, Medium, or Low — always know what matters most |
| 🔍 **Smart Filters** | Filter by All / Active / Completed / High / Medium / Low in one click |
| 🌙 **Dark & Light Mode** | Theme toggle with localStorage persistence |
| 🔐 **User Auth** | Register & Login system with localStorage — per-user task storage |
| ✏️ **Inline Editing** | Edit any task directly in the list with a double-click style flow |
| 📱 **Fully Responsive** | Works perfectly on mobile, tablet, and desktop |
| 🎨 **Glassmorphism UI** | Premium dark UI with gradient accents, blur effects, and smooth animations |

---

## 🤖 AI Assistant — How It Works

The floating **✦ AI button** opens a chatbot panel in the dashboard. It:

- Reads your **live task data** (total, done, pending, priorities) in real time
- Sends context to **Gemini 2.0 Flash** via the REST API
- Maintains a **multi-turn conversation history** (last 20 messages)
- Falls back gracefully to smart offline replies if API is unavailable
- Quick-chip buttons for common questions: *"Analyze my tasks"*, *"What should I do first?"*, *"Productivity tips"*

```
User: "আমার সবচেয়ে urgent task কোনটা?"
AI:   "তোমার 3টা High Priority task বাকি আছে। সবচেয়ে আগে
       'Client Report' শেষ করো — এটা দিয়েই শুরু করো! 🎯"
```

---

## 🗂️ Project Structure

```
taskflow/
├── index.html      # Full SPA markup — all pages (Home, Login, Register, Dashboard)
├── style.css       # All styles — glassmorphism, animations, responsive layout
└── script.js       # All logic — auth, tasks, pie chart, Gemini AI chatbot
```

> **Zero dependencies.** No npm, no build step, no framework. Open `index.html` and it just works.

---

## 🚀 Getting Started

### Option 1 — Open Directly
```bash
git clone https://github.com/YOUR_USERNAME/taskflow.git
cd taskflow
# Open index.html in your browser — done!
```

### Option 2 — Live Server (Recommended)
```bash
# If you have VS Code, install the Live Server extension
# Right-click index.html → "Open with Live Server"
```

### Option 3 — GitHub Pages
Push to GitHub and enable **Pages** from `Settings → Pages → Deploy from main branch`.  
Your app will be live at: `https://YOUR_USERNAME.github.io/taskflow/`

---

## 🔑 Gemini API Setup

The app uses **Google Gemini 2.0 Flash** for the AI chatbot.

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Open `script.js` and replace the key on line ~1:
   ```js
   const GEMINI_KEY = 'YOUR_GEMINI_API_KEY_HERE';
   ```
3. Save and refresh — the AI chatbot is now live!

> ⚠️ **Note:** Keep your API key private. For production use, move it to a backend server or use environment variables.

---

## 📸 Pages & Screens

```
🏠 Home Page
   ├── Hero section with live AI chat preview
   ├── Stats band (10K+ users, 500K+ tasks)
   ├── AI features showcase section
   ├── Feature cards grid
   └── Testimonials + CTA

🔐 Login / Register
   └── Clean auth forms with validation & error messages

📋 Dashboard
   ├── Welcome header with date
   ├── Stats cards (Total / Done / Remaining)
   ├── Progress bar with live %
   ├── Pie chart (Completed / High Priority / Remaining)
   ├── Task add form (text + priority selector)
   ├── Filter buttons (All / Active / Completed / Priority)
   ├── Task list (check / edit / delete per item)
   └── Floating AI Chatbot (✦ button)
```

---

## 🛠️ Tech Stack

- **HTML5** — Semantic SPA structure, single file
- **CSS3** — Custom properties, glassmorphism, keyframe animations, CSS Grid & Flexbox
- **Vanilla JavaScript (ES6+)** — No framework, async/await, localStorage API
- **Google Gemini 2.0 Flash** — AI responses via REST API
- **Google Fonts** — Inter typeface
- **SVG** — Animated donut pie chart, send icon, check icons

---

## 🎨 UI Highlights

- **Glassmorphism** cards with `backdrop-filter: blur`
- **Gradient accents** — `#00d4ff` → `#ff4fd8` (cyan to pink)
- **Animated floating button** with pulse glow effect
- **Typing indicator** with bouncing dots
- **Smooth page transitions** and task add/remove animations
- **Theme persistence** across sessions

---

## 📝 License

This project is open source under the [MIT License](LICENSE).

---

<div align="center">

**Made with ❤️ using Vanilla JS + Gemini AI**

⭐ Star this repo if you found it useful!

</div>
