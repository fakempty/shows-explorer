# Shows Explorer

A Vue 3 + TypeScript web application for browsing, searching, filtering, and managing TV shows powered by the TVmaze API, structured around Feature-Sliced Design (FSD).

- **Live Demo:** https://shows-explorer.vercel.app
- **Repository:** https://github.com/fakempty/shows-explorer
- **Project Board:** [shows-explorer](https://github.com/users/fakempty/projects/1)

## Tech Stack

- **Framework:** Vue 3 (`<script setup lang="ts">`), Vue Router
- **State Management:** Pinia
- **UI Kit:** PrimeVue
- **Language & Tooling:** TypeScript, Vite, SCSS
- **Code Quality:** ESLint, `vue-tsc`
- **Deployment:** Vercel (`vercel.json` SPA rewrites to `/index.html`)
- **Architecture:** Feature-Sliced Design (`app`, `pages`, `widgets`, `features`, `entities`, `shared`)

## Project Structure

- `src/app` — providers, state persistence, router, global styles, and `App.vue`
- `src/pages` — route views (`catalog`, `show-details`, `show-episodes`, `watchlist`, `not-found`)
- `src/widgets` — composite UI blocks (`header-nav`, `shows-catalog`, `show-details`)
- `src/features` — user actions and domain flows (`add-show-review`, `filter-shows`, `manage-watchlist`, `theme-preferences`)
- `src/entities` — domain models, API clients, stores, and cards (`cast`, `episode`, `show`, `watchlist`)
- `src/shared` — HTTP client, API config, utilities, and reusable UI components

## Getting Started

```bash
npm install
npm run dev
```

## Team (Team-2)

- Кадюк Микола Вікторович
- Кінел Михайло Васильович
- Левандовський Станіслав Віталійович
