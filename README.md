---
<div align="center">

<img src="./repo-card.png" alt="Mobile-Scratchpad project card" width="100%" />
<br /><br />

<p><strong>A mobile version of a personal, convenient and remotely accesible scratchpad for easily sharing snippets of texts, code blocks and other small files.</strong></p>

<p>Built for users who need a fast mobile scratchpad that keeps text, code snippets, and small file notes available across devices without manual copying.</p>

<p>
  <a href="#overview">Overview</a> |
  <a href="#what-problem-it-solves">What It Solves</a> |
  <a href="#feature-highlights">Features</a> |
  <a href="#screenshots">Screenshots</a> |
  <a href="#quick-start">Quick Start</a> |
  <a href="#tech-stack">Tech Stack</a>
</p>

<h3><strong>Made by Naadir | March 2026</strong></h3>

</div>

---

## Overview

Mobile-Scratchpad is a React Native and Expo mobile app that demonstrates how a web-based scratchpad can be embedded inside a native mobile shell using React Native WebView. The scratchpad is designed for storing short text notes, reusable code blocks, and small file references in one remote-accessible place.

The project uses Supabase as the backend layer for storing scratchpad data, while the scratchpad interface itself is built as a plain HTML, CSS, and vanilla JavaScript web frontend. That frontend is then loaded inside the mobile app through WebView, giving the user a mobile app experience while keeping the scratchpad logic portable.

For demo purposes, the full website has been omitted. This repository focuses on showing the mobile implementation pattern: how a hosted or bundled scratchpad web app can be displayed inside an Expo app and used as the mobile version of a remotely accessible personal workspace.

## What Problem It Solves

- Removes the friction of sending snippets to yourself through messages, emails, or temporary notes
- Replaces scattered manual copy-paste workflows with a single remote scratchpad flow
- Makes text snippets, code blocks, and small file notes easier to access from a mobile device
- Provides a cleaner mobile wrapper for an existing web scratchpad instead of rebuilding the whole interface natively

### At a glance

| Track | Analyse | Compare |
|---|---|---|
| Scratchpad entries, snippets, code blocks, and small file notes | Stored content state, update flow, and mobile WebView behaviour | Web scratchpad access versus mobile embedded access |
| Text input, saved snippets, backend records, and WebView load state | Supabase-backed persistence and frontend rendering inside the app | Manual sharing versus centralised remote storage |
| Save, retrieve, update, and view scratchpad content | Mobile screen output and embedded web interface behaviour | Native rebuild effort versus WebView implementation speed |

## Feature Highlights

- **Mobile WebView shell**, embeds the scratchpad website inside a React Native app for fast mobile access
- **Remote backend storage**, uses Supabase to keep scratchpad content available beyond a single local device
- **Plain web frontend compatibility**, supports an HTML, CSS, and vanilla JavaScript scratchpad interface without requiring a full native rewrite
- **Snippet-focused workflow**, keeps short text, code blocks, and small file notes easy to store and retrieve
- **Expo-based development**, runs through Expo Go for simpler testing on physical devices
- **Demo implementation pattern**, shows how the full scratchpad website can be connected even though the production web frontend is omitted from this demo

### Core capabilities

| Area | What it gives you |
|---|---|
| **Mobile access** | A phone-ready version of a personal scratchpad through React Native WebView |
| **Remote persistence** | Supabase-backed storage for scratchpad content when connected to the live web frontend |
| **Web-to-mobile reuse** | A practical path for turning an existing website into a mobile app without rebuilding the UI from scratch |
| **Snippet management** | A central place to save and revisit small text blocks, code snippets, and file notes |

## Screenshots

<details>
<summary><strong>Open screenshot gallery</strong></summary>

<br />

<div align="center">
  <img src="./portfolio/Screen1.png" alt="Mobile scratchpad home screen loaded inside the app WebView" width="88%" />
  <br /><br />
  <img src="./portfolio/Screen2.png" alt="Scratchpad interface for viewing and managing saved snippets" width="88%" />
  <br /><br />
  <img src="./portfolio/Screen3.png" alt="Mobile WebView implementation demonstrating the embedded web scratchpad flow" width="88%" />
</div>

</details>

## Quick Start

```bash
# Clone the repo
git clone https://github.com/Naadir-Dev-Portfolio/Mobile-Scratchpad.git
cd Mobile-Scratchpad

# Install dependencies
npm install

# Run
npx expo start
```

No API keys are required to inspect the mobile WebView implementation. A live connected version needs a hosted scratchpad frontend and Supabase project credentials configured in that frontend. The production website is omitted from this demo, so the app demonstrates the mobile embedding approach rather than shipping the full hosted scratchpad.

## Tech Stack

<details>
<summary><strong>Open tech stack</strong></summary>

<br />

| Category | Tools |
|---|---|
| **Primary stack** | `React Native`, `Expo`, `JavaScript` |
| **UI / App layer** | React Native app shell, Expo Go, React Native WebView, embedded HTML/CSS/vanilla JavaScript scratchpad frontend |
| **Data / Storage** | Supabase backend for remote scratchpad data storage |
| **Automation / Integration** | WebView integration between the mobile app and the scratchpad website |
| **Platform** | Android, iOS, and Expo-supported mobile development environments |

</details>

## Architecture & Data

<details>
<summary><strong>Open architecture and data details</strong></summary>

<br />

### Application model

The mobile app acts as a native wrapper around a web scratchpad. The user opens the Expo app, the React Native WebView loads the scratchpad website, and the embedded frontend handles the scratchpad interface. In the full connected version, the web frontend communicates with Supabase to save, retrieve, and update scratchpad entries.

The core flow is: mobile app launch -> WebView loads the scratchpad frontend -> user creates or views snippets -> frontend sends storage actions to Supabase -> saved scratchpad content becomes available remotely through the same backend.

### Project structure

```text
Mobile-Scratchpad/
+-- App.js
+-- package.json
+-- README.md
+-- repo-card.png
+-- portfolio/
    +-- mobile-scratchpad.json
    +-- mobile-scratchpad.webp
    +-- Screen1.png
    +-- Screen2.png
    +-- Screen3.png
```

### Data / system notes

- Scratchpad persistence is handled by Supabase in the full connected implementation
- The demo keeps the website frontend omitted, so no live Supabase credentials are required to review the mobile WebView structure
- The app is intended to run through Expo Go during development and can be adapted to load a hosted scratchpad URL or bundled local web assets

</details>

## Contact

Questions, feedback, or collaboration: `naadir.dev.mail@gmail.com`

<sub>React Native / Expo / JavaScript</sub>

---
