# Korean Vocabulary Flashcard Web App

A modern Quizlet-inspired Korean vocabulary study app built with **React + Vite + Tailwind CSS**.

## Features

- Deck management: create, edit, delete decks
- Flashcard creator: Korean word, romanization, Vietnamese meaning, note/example
- Study mode: 3D flip card, click to flip, `Space` to flip, `←/→` to navigate
- LocalStorage persistence: decks and progress survive page refresh
- Responsive UI: desktop and mobile friendly
- Glassmorphism + pastel pink/purple gradient design

## Tech stack

- React 18
- Vite
- Tailwind CSS
- LocalStorage

---

## Run locally on Mac Intel

### 1) Install Node.js
Use the latest LTS version from Node.js or install via `nvm`.

Check:
```bash
node -v
npm -v
```

### 2) Install dependencies
From the project folder:
```bash
npm install
```

### 3) Start development server
```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

```bash
http://localhost:5173
```

### 4) Build for production
```bash
npm run build
```

### 5) Preview production build
```bash
npm run preview
```

---

## Deploy to GitHub Pages

This project uses Vite, so GitHub Pages deployment is straightforward.

### Option A: Manual GitHub Pages deploy
1. Create a GitHub repository.
2. Push this project to that repo.
3. In `vite.config.js`, set:

```js
base: '/YOUR_REPO_NAME/'
```

4. Run:
```bash
npm run build
```

5. Upload the contents of `dist/` to GitHub Pages, or use a Pages deployment workflow.

### Option B: GitHub Actions
A common workflow is:
- build with `npm run build`
- publish the `dist/` folder to GitHub Pages

You can add a workflow later if you want a fully automated deploy.

---

## Data storage
All decks, cards, and study state are saved in `localStorage` under:

- `korean-vocab-flashcards-v1`
- `kvf-theme`

To reset everything, clear site data in the browser.

---

## Notes
- The app includes starter decks so it is usable immediately after first launch.
- The UI is intentionally soft, minimal, and study-friendly.
- This is a front-end-only project; no backend is required.
