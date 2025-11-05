# ⏰ Time-Travel Debugger

> **Rewind, replay, and analyze your React applications like never before.**

A cutting-edge debugging tool that records every state change in your app, allowing you to travel back in time, inspect state at any moment, and use AI-powered analysis to detect bugs and patterns.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.3-61dafb)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

### 🎬 **Time-Travel Controls**
- **Rewind & Replay:** Scrub through your app's entire history
- **Step-by-Step:** Navigate forward and backward through state changes
- **Timeline Visualization:** See all state changes on an interactive timeline
- **Instant Jump:** Click any point to instantly travel there

### 🔍 **Deep State Inspection**
- **Hierarchical State Viewer:** Expand/collapse nested objects and arrays
- **Change Tracking:** See exactly what changed, when, and why
- **Stack Traces:** View the code that triggered each change
- **Type-Aware Display:** Color-coded values by type

### 🤖 **AI-Powered Analysis**
- **Pattern Detection:** Automatically finds rapid changes, errors, and anomalies
- **Issue Identification:** Highlights undefined/null access and error chains
- **Smart Suggestions:** Get actionable recommendations to fix problems
- **Performance Metrics:** Track state update frequency and patterns

### 💾 **Session Management**
- **Export/Import:** Save debugging sessions for later review
- **Persistent Storage:** Sessions survive page refreshes
- **Share with Team:** Export and share problematic sessions
- **IndexedDB Backend:** Fast, local storage with large capacity

### 🎨 **Next-Gen UI**
- **Dark Mode:** Beautiful, modern dark interface
- **Smooth Animations:** Powered by Framer Motion
- **Neon Gradients:** Eye-catching color scheme
- **Responsive Design:** Works on all screen sizes

---

## 🚀 Quick Start

### Installation

```bash
# Clone or create new project
npm create vite@latest time-travel-debugger -- --template react
cd time-travel-debugger

# Install dependencies
npm install framer-motion lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Start development server
npm run dev
```

### Basic Usage

```javascript
import { useTimeTravelDebugger } from './hooks/useTimeTravelDebugger';

function App() {
  const {
    state,
    updateState,
    trackEvent,
    isRecording,
    startRecording,
    snapshots,
    jumpTo
  } = useTimeTravelDebugger({
    user: { name: 'John' },
    count: 0
  });

  // Use tracked state
  const increment = () => {
    trackEvent('INCREMENT', {});
    updateState(prev => ({ ...prev, count: prev.count + 1 }));
  };

  return (
    <div>
      <button onClick={startRecording}>Start Recording</button>
      <button onClick={increment}>Count: {state.count}</button>
    </div>
  );
}
```

---

## 📖 How It Works

### Architecture

```
┌──────────────────┐
│   Your App       │  ← Uses tracked state
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  State Tracker   │  ← Proxy intercepts all changes
│  (Proxy Layer)   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Time-Travel     │  ← Manages timeline & navigation
│  Engine          │
└────────┬─────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌─────────┐ ┌──────────┐
│IndexedDB│ │ UI Layer │
│ Storage │ │ Debugger │
└─────────┘ └──────────┘
```

### Core Concepts

1. **Proxy-Based Tracking:** Wraps your state object and intercepts all mutations
2. **Snapshot System:** Records complete state at each change
3. **IndexedDB Storage:** Persists snapshots locally for large datasets
4. **Timeline Navigation:** Jump to any point in time instantly
5. **AI Analysis:** Pattern detection algorithms analyze your state history

---

## 🎯 Use Cases

### 1. **Debug Complex State Machines**
Track state transitions and find where things go wrong in multi-step workflows.

### 2. **Reproduce Production Bugs**
Record user sessions and replay them exactly to identify issues.

### 3. **Performance Optimization**
Identify unnecessary re-renders and optimize state update patterns.

### 4. **Team Collaboration**
Export problematic sessions and share with teammates for debugging.

### 5. **Learning & Education**
Visualize how state changes propagate through your application.

---

## 🛠️ API Reference

### `useTimeTravelDebugger(initialState)`

Returns an object with:

```typescript
{
  // State management
  state: Object,                    // Current tracked state
  updateState: (updates) => void,   // Update state (tracked)
  trackEvent: (type, data) => void, // Track custom events
  
  // Recording controls
  isRecording: boolean,
  startRecording: () => void,
  stopRecording: () => void,
  
  // Time travel
  snapshots: Array<Snapshot>,
  currentIndex: number,
  jumpTo: (index) => void,
  stepBack: () => void,
  stepForward: () => void,
  
  // Analysis
  analysis: Object | null,
  runAnalysis: () => Analysis,
  
  // Session management
  clearHistory: () => Promise<void>,
  exportSession: () => Object,
  importSession: (data) => Promise<void>
}
```

---

## 🎨 Customization

### Styling

The debugger uses Tailwind CSS with custom neon colors:

```javascript
// tailwind.config.js
colors: {
  neon: {
    blue: '#00f3ff',
    purple: '#b537ff',
    pink: '#ff006e',
    green: '#00ff94',
  }
}
```

### Custom Analysis Rules

Extend the AI analysis:

```javascript
// src/core/TimeTravelEngine.js
generateSuggestions(patterns, issues) {
  // Add your custom analysis logic
  if (patterns.customMetric > threshold) {
    suggestions.push({
      severity: 'warning',
      message: 'Custom issue detected'
    });
  }
}
```

---

## 📦 Project Structure

```
time-travel-debugger/
├── src/
│   ├── core/                    # Core engine
│   │   ├── StateTracker.js      # Proxy-based tracking
│   │   ├── HistoryStorage.js    # IndexedDB wrapper
│   │   └── TimeTravelEngine.js  # Main engine
│   │
│   ├── components/              # UI components
│   │   ├── Debugger.jsx         # Main debugger UI
│   │   ├── Timeline.jsx         # Timeline visualization
│   │   ├── StateInspector.jsx   # State tree viewer
│   │   ├── ActionLog.jsx        # Action history
│   │   └── AIAnalysis.jsx       # AI analysis panel
│   │
│   ├── hooks/
│   │   └── useTimeTravelDebugger.js  # React integration
│   │
│   ├── demo/
│   │   └── DemoApp.jsx          # Example application
│   │
│   ├── App.jsx                  # Main app
│   └── main.jsx                 # Entry point
│
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚢 Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

### Docker
```bash
docker build -t time-travel-debugger .
docker run -p 3000:3000 time-travel-debugger
```


----

## 🙏 Acknowledgments

- Built with [React](https://react.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Animated with [Framer Motion](https://www.framer.com/motion/)
- Icons by [Lucide](https://lucide.dev/)

