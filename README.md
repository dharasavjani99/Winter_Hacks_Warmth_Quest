# ❄️ Warmth Quest: 7 Day Survival

A browser survival game built for **AWS Winter Hacks 2026**. You are heading home from a long trip when a snowstorm buries the tunnel. Rescue crews say it will take a week to clear it. The only shelter is an empty cabin. Keep your **warmth, hunger, thirst and energy** up for seven days and make it out alive.

> **Status:** playable, Days 1 to 7. Accounts, Continue/Restart and DynamoDB (LocalStack) saving added in v1.2. See the [Roadmap](#roadmap).

---

## Team

- [Dhara Savjani](https://github.com/dharasavjani99)
- [Diya Patel](https://github.com/diyapatel-coder)
- [Megha Patel](https://github.com/meghapatel313)
- [Dhruv Savjani](https://github.com/dhruvsavjani909-lab)

---

## Screenshots

### Story Introduction
![Story Introduction](screenshots/story_intro.png)

### Main Menu
![Warmth Quest Main Menu](screenshots/title_screen.png)

### Cabin Gameplay
![Cabin Gameplay](screenshots/cabin_gameplay.png)

### Forest Mini-game
![Chop Wood Mini-game](screenshots/forest_minigame.png)

---

## The story: 7 days in the storm

| Day | Theme | What you learn / do | Status |
|---|---|---|---|
| 1 | Melt the snow | Learn the cabin routine: snow to water, fire for warmth, berries for food | ✅ Done |
| 2 | Wood and water | Chop firewood in the forest, stock the cupboard, keep the fire alive | ✅ Done |
| 3 | Blankets and cleaning | Solve puzzles to find blankets, wash and dry them, sweep the cabin | ✅ Done |
| 4 | Food is running out | Unlock recipes, forage, cook, store food | ✅ Done |
| 5 | Fever | Survive an illness: herbs, tea, a hot meal, medicine | ✅ Done |
| 6 | Petrol and repairs | Find the key, petrol, oil, a spare part, clear the car | ✅ Done |
| 7 | The tunnel opens | Pack up, drive home, the ending | ✅ Done |

From Day 3 onward the game leans on **mini-games**: collect coins, find items and store them in the chest.

## How to play

| Action | Keyboard | Touch |
|---|---|---|
| Move | `W A S D` / arrow keys | On-screen pad |
| Interact | `E`, `Space` or `Enter` | `E` button, or tap a hotspot |
| Objectives | 🎒 button | 🎒 button |
| Travel | 🔍 Explore button | 🔍 Explore button |

Survival rules:
- Every action costs energy, hunger and thirst. Being outside also drains warmth.
- Hunger, thirst or warmth reaching 0 ends the run.
- To sleep and start the next day you must finish the day's checklist **and** be warm, fed and hydrated enough.
- Berries left in your pack spoil overnight. Keep food in the fridge.

## Tech stack

| Layer | Tech |
|---|---|
| Game | Vanilla JavaScript, HTML, CSS (DOM and canvas mini-games) |
| Backend | Node.js 18+, Express 4 |
| Database | Amazon DynamoDB. Locally it runs in [LocalStack](https://www.localstack.cloud/) (Docker). A JSON-file mode exists for quick tests |
| Tests | Node's built-in test runner, plus a DynamoDB emulator (dynalite) so the DynamoDB code is tested without Docker |

## Project structure

```text
Winter_Hacks_Warmth_Quest/
├── frontend/                 # The game, served as static files
│   ├── index.html
│   ├── style.css
│   ├── account.js            # Sign up / log in, Continue or Restart, autosave
│   ├── snow.js               # Snowfall + frost decoration
│   ├── game.js               # Game logic, story intro and main page
│   ├── main_page.jpg         # Title picture behind the Play button
│   └── *.jpg / *.png         # Backgrounds and sprites
├── backend/
│   ├── server.js             # Entry point: waits for the database, creates the table, starts the API
│   ├── src/
│   │   ├── app.js            # Express app, middleware, error handling
│   │   ├── config.js         # Environment configuration
│   │   ├── auth.js           # Password hashing, session tokens
│   │   ├── validate.js       # Server-side validation of names and game state
│   │   ├── errors.js
│   │   ├── routes/
│   │   │   ├── accounts.js   # Sign up / log in / log out
│   │   │   ├── players.js    # Anonymous player create / delete
│   │   │   └── saves.js      # Load / save / restart
│   │   └── db/
│   │       ├── index.js      # Picks the store from the STORAGE env var
│   │       ├── dynamo.js     # DynamoDB store
│   │       ├── table.js      # Wait for DynamoDB + create the table
│   │       └── localStore.js # JSON file store (no Docker needed)
│   ├── scripts/              # create-table.js, db-check.js
│   ├── tests/                # api.test.js, dynamo.test.js, e2e-flow.js (browser, optional)
│   └── .env.example
├── screenshots/              # README gameplay screenshots
├── docs/
│   └── sample_player_record.json  # Sanitized example of a saved player record
├── docker-compose.yml        # LocalStack (DynamoDB)
├── .env.example              # Only for docker compose (LocalStack image / token)
├── package.json              # Convenience scripts
├── LICENSE
└── README.md
```

## Run it locally

You need [Node.js 18+](https://nodejs.org/) and [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for the local DynamoDB). Commands work in Windows PowerShell, macOS and Linux.

```bash
git clone https://github.com/dharasavjani99/Winter_Hacks_Warmth_Quest.git
cd Winter_Hacks_Warmth_Quest

npm run install:backend
copy backend\.env.example backend\.env     # macOS/Linux: cp backend/.env.example backend/.env
npm run db:up        # starts LocalStack (DynamoDB) in Docker
npm start            # creates the table on first start, then serves the game
```

Open <http://localhost:3000>. Sign up, play, close the tab, come back and log in: you can **Continue** where you stopped.

Useful commands:

| Command | What it does |
|---|---|
| `npm run db:up` / `npm run db:down` | Start / stop LocalStack |
| `npm run db:check` | Confirms the database is reachable and a write/read round trip works |
| `npm run db:logs` | Follow the LocalStack log |
| `npm test` | Backend tests (accounts, saves, decimal stats, DynamoDB code path) |

**No Docker?** Set `STORAGE=local` in `backend/.env`. Saves then go to `backend/data/local-db.json`. Fine for a quick look, but use LocalStack for real testing.

## Use LocalStack (local DynamoDB)

[LocalStack](https://www.localstack.cloud/) pretends to be AWS on your computer, so you can use DynamoDB with no AWS account and no cost.

1. `npm run db:up`. The default image in `docker-compose.yml` is `localstack/localstack:4.12`, an older release that needs **no account**.
2. `backend/.env` (copied from `.env.example`) already points at it: `STORAGE=dynamo`, `DYNAMO_ENDPOINT=http://localhost:4566`, fake keys `test`/`test`.
3. `npm start`. The server waits for LocalStack to be ready and **creates the table `WarmthQuestPlayers` itself**. `npm run create-table` still works if you want to do it by hand.
4. `npm run db:check` should print `OK reachable` and `OK wrote, read back ...`. The health endpoint (`/api/health`) reports `"storage": "dynamo"`.

**Newest LocalStack image:** since March 2026, `localstack/localstack:latest` needs a free LocalStack account and auth token. To use it, copy `.env.example` (project root) to `.env`, then set `LOCALSTACK_IMAGE=localstack/localstack:latest` and `LOCALSTACK_AUTH_TOKEN=...`, and run `npm run db:up` again.

**Does progress survive restarts?** Always when only the Node server restarts. For the LocalStack container itself, `docker-compose.yml` turns on `PERSISTENCE=1` and stores data in `localstack-data/`. Whether your LocalStack image/plan honours that depends on LocalStack, so run `npm run db:down`, `npm run db:up`, then log in again to check on your machine. If the data is gone, accounts and saves reset whenever the container is recreated. Real AWS DynamoDB is always durable.

**Always open the game at <http://localhost:3000>.** The login is remembered per address, so another port or opening `index.html` directly looks like a new browser (you can still log in again and Continue).

## API reference

Base URL: `http://localhost:3000/api`. All bodies are JSON. Errors look like `{ "error": { "code": "...", "message": "..." } }`.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | no | Status and active storage backend |
| POST | `/auth/signup` | no | Create an account. Body: `{ username, password, team? }`. Returns `{ playerId, token, username, team, hasSave }`. `409 username_taken` if the name exists (case-insensitive) |
| POST | `/auth/login` | no | Body: `{ username, password }`. Same response as sign-up. Limited to 10 failed attempts per 15 min per address |
| POST | `/auth/logout` | yes | Ends this device's session only |
| DELETE | `/saves/me` | yes | Start over: clears saved progress, keeps the account |
| POST | `/players` | no | Create a player. Body: `{ "name": "optional" }`. Returns `{ playerId, token, name }`. **The token is shown only once.** |
| GET | `/saves/me` | yes | Returns `{ playerId, name, version, updatedAt, state }` (`state` is `null` for a new player) |
| PUT | `/saves/me` | yes | Body: `{ "state": {...}, "expectedVersion": 3 }`. Returns `{ version, updatedAt }`. `409 version_conflict` if `expectedVersion` is stale |
| DELETE | `/players/me` | yes | Deletes the player and their save |

**Auth headers** for protected routes:

```text
Authorization: Bearer <token>
X-Player-Id: <playerId>
```

**Try it in PowerShell:**

```powershell
$p = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/players -ContentType application/json -Body '{"name":"Dhara"}'
$h = @{ Authorization = "Bearer $($p.token)"; "X-Player-Id" = $p.playerId }
Invoke-RestMethod -Uri http://localhost:3000/api/saves/me -Headers $h
```

**Validation:** the server checks the shape and ranges of every save (day 0 to 6, stats 0 to 100 and **may be decimals**, whole non-negative items and coins, 50 KB max). It does not yet check that progress is *plausible* (for example, jumping from 0 to 5000 coins), which is on the roadmap.

**Rate limits:** 120 requests per minute per address on the API, and 20 new players per hour per address.

## Accounts and saved progress

The game opens on a **Sign up / Log in** screen. Usernames are 3-20 characters (letters, numbers, `_ . -`, case-insensitive) and passwords 8-72 characters. Passwords are stored only as salted `scrypt` hashes. Each login issues a session token (kept in the browser, up to 5 devices at once).

What happens after you log in:

| Your account | You see |
|---|---|
| New, or no saved progress | The story, then the **main page** (Warmth Quest picture) and **Play** |
| Has saved progress | **Continue: Day N**, **Restart from the beginning**, or **Log out** |

- **Continue** loads your save from DynamoDB and puts you straight back in the game where you stopped (no story, no main page). It works from any browser.
- **Restart** asks "This erases your saved progress. Sure?". If you confirm, the save is wiped (the account stays) and the story plays from the beginning, then the main page and Play.
- **Autosave starts when you press Play** (or Continue), not at login. So closing the tab during the story never leaves a stray "Day 1" save. After that it saves 2 seconds after any change, every 10 seconds, and when the tab is hidden or closed. The 👤 button in-game has **Save now** and **Save and log out**.
- If a save is rejected by the server, the 👤 menu says so ("Not saved: ...") instead of pretending to be offline.
- If a saved game can't be loaded, nothing is overwritten. You can reload to retry or choose Restart.
- Game over or finishing Day 7 clears the save so the next login starts a new run.
- DynamoDB needs no schema change for accounts: usernames are claimed with marker items (`playerId = "u#<username>"`). If creating the player fails after the name was claimed, the name is released again.

### Example of a saved player record

The [`docs/sample_player_record.json`](docs/sample_player_record.json) file contains a **sanitized example** of a stored player record. It shows the kind of gameplay information that is persisted, including the player's game state, inventory, stats, coins, save version and last-updated timestamp.

Sensitive fields, including unique player identifiers, password hashes and authentication-token hashes, are intentionally omitted. The file is provided for documentation and demonstration; it is not a live database connection or a complete production record.

**Main page picture:** `frontend/main_page.jpg` (it already contains the Warmth Quest logo) is shown with a Play button. If the file is missing, the game falls back to `cabin_cut.jpg` with a text title.

## Look and feel

Everything below is decoration only (`frontend/snow.js` and the end of `frontend/style.css`). It never blocks clicks and doesn't change gameplay.

- **Snowfall** in two depth layers with a drifting breeze. It falls over the title screens, outdoors (a bit heavier in the forest and lumber camp) and stops when you step inside the cabin.
- **Frost border:** when your warmth drops to 25 or below, icy blue frost creeps in from the screen edges.
- **Title screens:** twinkling stars, a faint aurora, a bobbing snowflake, glowing title text, cards that fade up, and a slow zoom plus a pulsing Play button on the main page.
- **In game:** a soft vignette, hotspot labels that gently pulse, and lift-on-hover inventory slots.
- **Page extras:** a 🔥 tab icon, theme colour and share-preview tags (they use `main_page.jpg`).
- **Accessibility:** if the device is set to "reduce motion", the snow and animations switch off. The tab also pauses the snow when hidden.

To tone it down, lower the `Math.min(190, ...)` flake cap in `snow.js`, or delete the `<script src="snow.js">` line in `index.html` to remove snow completely.

## Testing

```bash
npm test                      # accounts, saves, decimals; runs the same code against a DynamoDB emulator too
npm run db:check              # with LocalStack running: real round trip against LocalStack
```

`backend/tests/e2e-flow.js` drives a real browser through sign up, story, Play, autosave, Continue, Restart and logging in from a second browser. It is optional and needs Playwright:

```bash
npm i --no-save playwright --prefix backend
npx --prefix backend playwright install chromium
node backend/tests/e2e-flow.js
```

## Security notes

- Passwords are hashed with `scrypt`. Each login gets a random 256-bit session token and only its hash is stored.
- Secrets live in `backend/.env` or your AWS profile, never in the repo.
- For production, serve over HTTPS and set `CORS_ORIGINS` if the frontend is hosted on a different domain.

## Roadmap

- [x] **Step 1: Backend.** Structured Express API, DynamoDB and local stores, auth, validation, versioned saves, tests, docs
- [x] **Step 2: Connect the current game to the API.** Auto-save, "Continue" on load, conflict handling
- [x] **Step 3: Accounts and saving (v1.2).** Sign up / log in, Continue or Restart, Warmth Quest main page, DynamoDB on LocalStack
- [x] **Step 4: Days 4 to 7** Recipes, fever, petrol and repairs, the ending (in the current game)
- [x] **Step 5: Polish and Touches**

## AI Assistance and Acknowledgement

We used AI tools as supporting assistants during the development of this project.

**Claude (Anthropic)** was used to understand technical concepts related to open-source AWS services, explore implementation approaches, debug code, and get suggestions for improving parts of the codebase.

**ChatGPT (OpenAI)** was used as an image creation and visual design assistance tool. It helped us translate our creative ideas and thoughts into visual representations, explore visual concepts, and create images used in the game's visual presentation and design.

The core idea, storyline, gameplay design, day-by-day structure, mini-game concepts, and overall creative direction were conceived by our team. AI tools were used only as supporting resources for technical understanding, implementation assistance, and visual representation.

Our team directed the creative process, reviewed the generated suggestions and visuals, made decisions regarding their use, and carried out the project's testing, verification, and evaluation independently.

## License

MIT. See [LICENSE](LICENSE).
