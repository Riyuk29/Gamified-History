# HistoryQuest - Gamified History Learning App

HistoryQuest is a Paladin-inspired mobile learning app for history. It turns lessons into short interactive stories, then reinforces learning with quizzes, daily challenges, ranks, streaks, gems, achievements, and unlockable progression.

## Features

- Narrative lessons with story choices and consequences
- Timed quizzes with answer explanations
- XP, levels, ranks, gems, and streak tracking
- Skill tree progression across eras and regions
- Daily challenge mode
- Leaderboard and achievement screens
- Persistent local progress with AsyncStorage
- Dark adventure-themed interface optimized for mobile

## Tech Stack

- React Native 0.83
- Expo 55
- Expo Router
- React Context and AsyncStorage
- React Native Reanimated
- Lucide React Native icons
- Inter font family
- Jest and TypeScript

## Getting Started

```bash
npm install
npm run web
```

## Quality Checks

```bash
npm run typecheck
npm test -- --runInBand
npx expo export --platform web --clear
```

## Content

The app includes 12 lessons across 6 historical eras and 5 world regions.

| Era | Lessons |
| --- | --- |
| Ancient World | Fall of Rome, Silk Road, Ancient Egypt, Mesopotamia |
| Medieval Ages | Black Death, Magna Carta, Genghis Khan |
| Renaissance | Leonardo da Vinci |
| Imperial Age | French Revolution |
| Modern Era | Industrial Revolution, World War II |
| Contemporary | Cold War |

## Contest Materials

- AI logs: `ai-logs/`
- Screenshots: `screenshots/`
- Reflection: `REFLECTION.md`
- Submission checklist: `SUBMISSION_CHECKLIST.md`

The Loom walkthrough and final public GitHub URL should be added in the 8x Engineer submission form.
