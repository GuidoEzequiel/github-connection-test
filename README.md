# CycleSync

A mobile app for tracking a partner's menstrual cycle and surfacing thoughtful,
phase-aware date ideas, activities, and small gestures — so it's easier to stay
in tune with how someone is feeling as their cycle moves through its phases.

Built with Expo + React Native + TypeScript.

## Features (v1)

- **Cycle calendar & phase tracker** — log period start dates and see a
  month calendar color-coded by predicted phase (menstrual, follicular,
  ovulation, luteal), plus the current cycle day and days until the next
  period.
- **Curated suggestions** — a library of date ideas, activities, small
  gestures, and self-care tips tagged by phase and energy level, filterable
  on the Ideas tab and featured on the Today screen.
- **Mood & symptom journal** — a daily check-in (mood, energy, symptoms,
  notes) with a scrollable history.
- **Reminders** — an optional daily journal nudge and local notifications
  when the cycle transitions into a new phase.

This is v1 in solo mode: one person logs their own cycle and journal data
locally on-device. There's no account system or partner-linking yet — that's
a natural next step once the core experience is validated.

## Tech overview

- **Expo Router** (file-based routing) with a gated stack: unonboarded users
  see `app/onboarding.tsx`; onboarded users see the `app/(tabs)` group
  (Today, Calendar, Journal, Ideas, Settings).
- **State**: `src/context/CycleContext.tsx` loads/persists everything via
  `@react-native-async-storage/async-storage` (see `src/lib/storage.ts`) and
  exposes cycle settings, period log, and journal entries to the whole app.
- **Domain logic**: `src/lib/cycle.ts` computes cycle day, current phase, and
  the next predicted period date from `lastPeriodStart` / `cycleLength` /
  `periodLength`, using the luteal phase's relatively fixed ~14-day length to
  estimate the ovulation window.
- **Notifications**: `src/lib/notifications.ts` wraps `expo-notifications`
  for the daily reminder and phase-transition alerts; it's a no-op on web,
  where local notification scheduling isn't supported.
- **Suggestions data**: `src/data/suggestions.ts` is a static, curated list —
  no ML or personalization yet, just phase-tagged content.

## Running it

```bash
npm install
npm run start   # then press i / a / w, or scan the QR code with Expo Go
```

Platform-specific shortcuts: `npm run ios`, `npm run android`, `npm run web`.

## Project structure

```
app/                   Expo Router screens
  _layout.tsx          Root stack, gates onboarding vs. tabs
  onboarding.tsx        First-run setup (last period, cycle/period length)
  (tabs)/
    index.tsx           Today: current phase + featured suggestion
    calendar.tsx         Month calendar with phase coloring, log period start
    journal.tsx          Daily mood/symptom check-in + history
    suggestions.tsx       Browse ideas, filterable by phase
    settings.tsx          Cycle settings, reminders, reset data
src/
  components/          Shared UI (Card, PhaseTag, SuggestionCard, Stepper)
  context/CycleContext.tsx   App-wide state + persistence
  data/suggestions.ts   Curated suggestion library
  lib/cycle.ts          Phase/cycle-day/prediction math
  lib/date.ts           yyyy-mm-dd date helpers (UTC-safe arithmetic)
  lib/notifications.ts  Local notification scheduling
  lib/storage.ts         AsyncStorage read/write helpers
  theme/theme.ts         Shared colors, spacing, radius
  types.ts               Shared TypeScript types
```
