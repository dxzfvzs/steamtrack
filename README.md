# Next.js SteamTrack

This is a Next.js application that tracks and counts only Steam achievements that contribute to global stats on a Steam
profile, excluding non-valuable achievements.

## Requirements

- [Node.js](https://nodejs.org/) (>= v18.18.x)
- [pnpm](https://pnpm.io/) (>= v8.x.x)

## Installation

1. Clone the repository to your local machine:
   ```bash
   git clone https://github.com/dxzfvzs/steamtrack.git
   cd steamtrack
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up your Steam API key:
    - Go to the [Steam API key page](https://steamcommunity.com/dev/apikey) to generate your API key.
    - Create a `.env` file in the root of your project, and add your Steam API key:
      ```env
      STEAM_KEY=your_steam_api_key_here
      ```
    - Optionally, tune these (see `.env.example` for defaults):
      ```env
      NEXT_PUBLIC_BATCH_API_CALLS_LIMIT=-1
      NEXT_PUBLIC_STEAM_STORE_FETCH_COUNT=10000
      NEXT_PUBLIC_ACHIEVEMENTS_BUNDLE_FETCH_LIMIT=200
      ```

## Running the Project

1. Start the development server:
   ```bash
   pnpm dev
   ```

2. Open your browser and visit [http://localhost:3000](http://localhost:3000) to start using the app.

## Available Scripts

- `pnpm dev`: Starts the development server.
- `pnpm build`: Builds the application for production.
- `pnpm start`: Starts the production server.
- `pnpm build-and-start`: Builds and then starts the production server.
- `pnpm lint`: Runs the linter.

## Screenshots

### Fetching achievements

![Fetching game achievements](docs/images/fetching-game-achievements.png)

The progress bar fills in one increment per game as it's fetched from the Steam API — it's a 1:1 reflection of API calls made, not a fake loading animation.

> **Note:** Avoid running this in `dev` mode. Next.js dev mode can cause requests to fire twice, which may roughly double the number of Steam API calls used for a fetch.

### All games view

![All games view](docs/images/all-games-view.png)

A sortable table of every game found for the profile, with columns for App ID, name, achievements, completion %, and playtime.

### 100% view

![100% completed games view](docs/images/100-percent-view.png)

Same game table, filtered to games you've fully completed.

### Achievements tab

![Achievements tab](docs/images/achievements-tab.png)

Breaks achievements into sections such as "next most impactful achievement" (the single achievement that raises your global average the most) and "next fully completed game" (the game closest to 100%, sorted by effort).

### Manually adding a game

![Manual game add](docs/images/manual-game-add.png)

Use this when a game you own isn't showing up. Common causes:
- Steam API changes or quirks.
- Free-to-play games Steam doesn't reliably report via the API.
- Shared library games — these are only automatically fetched if they're cached for you, or if you've played them in the last 14 days (i.e. they appear under "Played Recently" on Steam). Playtime for shared games only refreshes while they're in that recently-played window, so some games may show no playtime even though you've played them.

## What means what

| Term | Meaning |
|---|---|
| **Global average** | The overall completion percentage Steam shows on a profile. Only counts games where you've unlocked at least one achievement — games with zero unlocked achievements are excluded. |
| **Progress % color** | Green = 70%+ complete, yellow = 35–70%, red = 35% or below. |
| **With achievements** | Games that have achievements defined at all (some games have none). |
| **No progress** | Has achievements, but none unlocked yet — doesn't count toward the global average. |
| **In Progress** | Some, but not all, achievements unlocked. |
| **100% / Completed** | Every achievement in the game unlocked. |
| **"Reflected in your global average"** | Whether this specific game's achievements count toward the profile-wide global percentage (yes once you've unlocked at least one). |
| **Achievement rarity %** | The percentage of all Steam players who've unlocked that specific achievement — lower means rarer. |
| **SteamID vs. Vanity** | SteamID is the numeric 17-digit account ID; Vanity is the custom profile URL name. Either can be used in the search box. |
