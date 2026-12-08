# SwiftParcel – Courier Booking & Tracking System

ITUE301 Open-Book Practical Examination (Set A) project.

## Frontend Configuration

Copy `frontend/.env.example` to `frontend/.env` and set the backend base URL:

```env
VITE_API_URL=http://localhost:5000
```

## Task 2: Lazy Loading & Bundle-Size Comparison

`AgentPanel` is lazy-loaded in `frontend/src/App.jsx` using `React.lazy()` and `Suspense` (`fallback="Loading agent tools..."`), which splits it into a separate chunk (`dist/assets/AgentPanel-Ce_Y7bbR.js`, `0.71 kB` / `0.36 kB` gzip).

| Build stage | Main JavaScript bundle size |
|---|---|
| Before lazy loading | Unavailable (no pre-lazy-loading SwiftParcel build or commit exists in Git history; commit `44cea45` contains only the initial Vite template) |
| After lazy loading | `271.83 kB` (`85.90 kB` gzip) — `dist/assets/index-Da-DUXSo.js` |
