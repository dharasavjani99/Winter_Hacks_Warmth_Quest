# Snowed In: 7 Day Survival

A simple browser survival game made for Winter Hacks 2026. Heading home from a long trip, you find the tunnel buried by snow. The only shelter is an empty cabin nearby. Survive seven days.

## Project structure

```
snowed-in/
├── frontend/        # The game (HTML, CSS, JS, images) - runs in the browser
│   ├── index.html
│   ├── style.css
│   ├── game.js
│   └── *.jpg / *.png
├── backend/         # Express server that serves the frontend
│   ├── server.js
│   └── package.json
├── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## Run locally

Option 1 - with the backend (needs Node.js 18+):

```bash
npm run install:backend
npm start
```

Then open http://localhost:3000

Option 2 - frontend only: open `frontend/index.html` in a browser.

## API

- `GET /api/health` - returns `{ "status": "ok" }`

## Deploy

The frontend is static, so it can be hosted on GitHub Pages, Netlify or Vercel (publish the `frontend/` folder). The backend can be deployed on any Node host (Render, Railway, AWS, etc.) with `npm start`.
