# CHRONOS — Cyber Digital Clock

<p align="center">
  <img src="assets/icon.png" alt="CHRONOS Logo" width="140" />
</p>

<h3 align="center">A Futuristic Digital Clock Experience</h3>

<p align="center">
  A modern cyberpunk-inspired digital clock application built for Android and Windows.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Android%20%7C%20Windows-00D9FF?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Electron-Desktop-47848F?style=for-the-badge&logo=electron&logoColor=white" />
  <img src="https://img.shields.io/badge/Capacitor-Mobile-119EFF?style=for-the-badge&logo=capacitor&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />
</p>

---

## Overview

**CHRONOS** is a futuristic digital clock application that combines a cyberpunk-inspired interface with practical time-management tools.

Designed for both Android and Windows, CHRONOS offers a clean, immersive experience with real-time clock functionality, customizable settings, and useful productivity features.

The project uses a shared web-based interface, packaged for Android with Capacitor and for Windows with Electron.

## Features

- **Digital Clock** — Real-time clock with a modern cyberpunk interface.
- **World Time** — View time across different time zones.
- **Jalali Calendar** — Persian date support.
- **Stopwatch** — Track elapsed time with precision.
- **Countdown Timer** — Set countdowns with audio notifications.
- **Custom Themes** — Personalize the application's appearance.
- **Audio Support** — Select and play custom audio files.
- **Fullscreen Mode** — Enjoy a distraction-free clock display.
- **Persistent Settings** — Save preferences between sessions.
- **Cross-Platform** — Available for Android and Windows.

## Screenshots

<p align="center">
  <!-- Add application screenshots here -->
  <i>Application screenshots coming soon.</i>
</p>

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive interface |
| JavaScript | Application logic |
| Capacitor | Android packaging |
| Electron | Windows desktop application |
| Electron Builder | Windows installer generation |
| Web Audio API | Audio functionality |
| LocalStorage | Persistent user settings |

## Project Structure

```text
CHRONOS/
├── android/                 # Android native project
├── assets/
│   ├── icon.png             # Application icon
│   └── icon.ico             # Windows application icon
├── electron/
│   └── main.cjs             # Electron main process
├── www/
│   ├── index.html           # Application interface
│   ├── style.css            # Application styles
│   └── main.js              # Application logic
├── keystore/                # Android signing keys (not committed)
├── dist/                    # Windows build outputs (not committed)
├── capacitor.config.json
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [Android Studio](https://developer.android.com/studio) (for Android development)
- [Java JDK](https://adoptium.net/) (for Android builds)

### Installation

Clone the repository:

```bash
git clone https://github.com/SinaAghajani/chronos.git
```

Navigate to the project directory:

```bash
cd chronos
```

Install dependencies:

```bash
npm install
```

### Run the Windows Desktop App

```bash
npm run desktop
```

### Build Windows Applications

Generate the portable executable and Windows installer:

```bash
npm run build:win
```

Build outputs will be generated in:

```text
dist/
```

### Run on Android

Synchronize the web application with the Android project:

```bash
npm run android:sync
```

Open the native Android project:

```bash
npm run android:open
```

You can then build and run the application using Android Studio.

## Build Outputs

| Platform | Package |
|---|---|
| Windows | Portable `.exe` |
| Windows | NSIS Installer `.exe` |
| Android | Release APK |

## Security & Privacy

- No backend server is required for the core application.
- User preferences are stored locally.
- Electron runs with context isolation enabled and Node.js integration disabled.
- Android signing credentials and private keys should never be committed to the repository.

## Roadmap

- [ ] Add more clock styles and visual themes.
- [ ] Improve customization options.
- [ ] Add additional world clock configurations.
- [ ] Optimize the Android and Windows user experience.
- [ ] Add more time-management utilities.

## Author

**Sina Aghajani**

Frontend Developer · Desktop & Mobile App Developer

- GitHub: [@SinaAghajani](https://github.com/SinaAghajani)
- LinkedIn: [Sina Aghajani](https://www.linkedin.com/in/sina-aghajani1/)

---

<p align="center">
  Designed and developed with passion by <strong>Sina Aghajani</strong>
</p>

<p align="center">
  <strong>CHRONOS — Time, Reimagined.</strong>
</p>
