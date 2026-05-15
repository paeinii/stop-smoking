# 🚭 Stop Smoking

A personal cigarette tracking app built with **React Native** and **Expo**. Set a daily limit, log every cigarette with a tap, watch your progress in real time, and earn rewards for going longer between smokes.

---

## ✨ Features

### Today Screen
- **Daily limit** — set how many cigarettes you allow yourself per day
- **Live counter** — see exactly how many you have left (goes negative if you exceed your limit)
- **Color-coded status** — green when you have plenty left, yellow when running low, red when over limit
- **One-tap logging** — big "I Smoked One" button always pinned at the bottom of the screen
- **Live timer** — counts up from your last cigarette in real time
- **Streak tracker** — shows consecutive days you stayed within your limit 🔥

### Rewards System
| Milestone | Prize |
|---|---|
| 30 minutes without smoking | ⭐ "Nice Discipline!" celebration |
| 1 hour without smoking | 🏆 "Outstanding!" celebration with animated confetti |

### History Screen
- Full log of every past day with smoked / limit and saved / over badge
- **Tap any day** to open a detailed breakdown:
  - **Timeline** — dot for every smoke positioned across a 24-hour bar
  - **By Time of Day** — bar chart across 6 × 4-hour blocks showing when you smoke most
  - **Smoke Log** — timestamped list with gap between each cigarette (color-coded: green = 30 min gap, gold = 1 hour gap)

### Design
- 🌙 Dark mode / ☀️ Light mode toggle (persists across restarts)
- Gradient cards and buttons
- Animated smoke button with pulse effect
- Smooth spring animations throughout

---

## 📱 Screenshots

> *(Coming soon)*

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Expo](https://expo.dev) SDK 54 |
| Language | TypeScript |
| UI | React Native |
| Gradients | expo-linear-gradient |
| Storage | @react-native-async-storage/async-storage |
| Safe Area | react-native-safe-area-context |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v18 or later
- [Expo Go](https://expo.dev/go) app on your phone

### Install & Run

```bash
# Clone the repo
git clone https://github.com/paeinii/stop-smoking.git
cd stop-smoking

# Install dependencies
npm install

# Start the dev server
npx expo start
```

Scan the QR code with:
- **iPhone** — Camera app → tap the notification → opens in Expo Go
- **Android** — Expo Go app → tap "Scan QR Code"

---

## 📂 Project Structure

```
stop-smoking/
├── App.tsx                    # Root: tab navigation + theme provider
├── app.json                   # Expo config (name, icon, splash)
├── assets/                    # Icons and images
├── components/
│   ├── Badge.tsx              # Colored label pill
│   ├── Button.tsx             # Multi-variant button
│   ├── Card.tsx               # Elevated card container
│   ├── DayDetail.tsx          # Day detail modal (timeline + chart)
│   ├── Input.tsx              # Text input with label/error
│   └── PrizeModal.tsx         # Animated reward celebration
├── context/
│   └── ThemeContext.tsx       # Dark/light mode state
├── hooks/
│   ├── useSmokingData.ts      # Core data + AsyncStorage persistence
│   └── useTimer.ts            # Live elapsed-time counter
├── screens/
│   ├── HomeScreen.tsx         # Main tracking screen
│   └── HistoryScreen.tsx      # Daily history list
└── theme/
    └── colors.ts              # Light/dark color tokens
```

---

## 💾 Data Model

All data is stored locally on device using AsyncStorage. No account or internet required.

```typescript
// Each past day
interface DayRecord {
  date: string;        // "YYYY-MM-DD"
  smoked: number;      // total cigarettes that day
  limit: number;       // daily limit set on that day
  smokeTimes: number[];// Unix timestamps of each smoke
}
```

At midnight, today's data is automatically archived to history and a fresh day begins.

---

## 📄 License

MIT — free to use and modify.
