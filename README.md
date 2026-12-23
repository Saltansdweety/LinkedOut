LinkedOut

A 3D browser game built with Three.js and vanilla JavaScript showcasing LinkedOut — a startup that helps musicians find the right collaborators. Play as Luke, follow audio clues, out-match rival startups by genre, and pitch investors to go global.

How to Play
Goal: Pair musicians (for example, a rapper and a producer) to reach Tbilisi's first 100 users, then pass the Investor Pitch Room with your $25,000 seed ask to unlock new cities.
Clues: Find lost CD players holding isolated stems (vocals vs. beats) to spot the right partner.
Rivals: Beat rival startups who match broadly—your edge is matching by genre and sub-genre.

Controls
WASD or Arrow Keys: Move
Shift: Sprint
Space: Jump
E: Grab or pair musicians and inspect CD players

Tech Stack
Vanilla JavaScript (ES Modules, no build step)
Three.js (loaded via a pinned CDN version)
Hosted with relative file paths on GitHub Pages

Project Structure
index.html — Entry point
settings.js — Game constants and configuration
player.js — Luke's movement, sprint, jump, and grab logic
enemies.js — Rival startup AI
levels.js — Tbilisi Level 1 and future cities
screens.js — Title, HUD, and Investor Pitch Room
assets/ — 3D models and audio files

Run Locally
Because ES modules and local assets are blocked when opening HTML files directly, run a quick local server in the project folder using the command python3 -m http.server 8000, then open http://localhost:8000 in your browser.
