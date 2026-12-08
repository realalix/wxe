# FitForge — Fitness & Bodybuilding Mobile App

A React Native (Expo) mobile app for bodybuilding, strength training, HIIT, cardio and yoga — all in one place.

## Features

- **Home** — daily streak card, adaptive "Today's Plan", smart auto progressive-overload suggestion, quick stats.
- **Train** — workout plans (strength / HIIT / conditioning) with quick-start AMRAP & EMOM sessions and a full workout runner (sets, rest timer, finish).
- **Exercise Library** — searchable, filterable exercise database with step-by-step instructions and pro tiers.
- **Yoga** — guided flow player with per-step countdowns (vinyasa, hatha, power, yin, weight-loss flows).
- **Progress** — streaks, volume, PRs, 7-day chart, body measurements.

## Free vs Pro

- **FitForge Free** — forever free, no credit card, no investment: 3 workout plans, basic exercise library, 2 yoga flows, streak tracking, progress dashboard. Data stays on-device (AsyncStorage, no cloud, minimal storage).
- **FitForge Pro** — unlimited personalized plans, full exercise library (barbells/machines/cables), all yoga flows, auto progressive overload, advanced analytics, streak freezes, custom plan builder. $12.99/mo or $99/yr (simulated purchase in-app).

## Tech

- React Native + Expo SDK 52, TypeScript, React Navigation (bottom tabs + stack), AsyncStorage, expo-haptics, @expo/vector-icons.

## Run

```bash
npm install
npx expo start
```

- Android: `npx expo start --android`
- iOS: `npx expo start --ios`

## Quality checks

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
```
