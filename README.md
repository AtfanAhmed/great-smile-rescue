# The Great Smile Rescue

*This was built during the term as a course project and uploaded to GitHub at the end of the term, so the history here starts with a single upload.*

A browser game that teaches kids how to look after their teeth. Kids play as the **Teeth Bite Knight** and finish 5 mini-game missions against the Sugar Bugs.

It's built with **plain JavaScript and the HTML5 canvas**, with no game engine and no libraries. Every character, background and animation is drawn with code, so the game has no image files.

**▶ Play it here: https://atfanahmed.github.io/great-smile-rescue/**

Made as my final project for IT301 at Concordia University of Edmonton: an educational game for a kids' dental clinic, *Teeth Bite Knight Kids Dentistry*.

![Start screen](screenshots/start.png)

## The 5 missions

![Mission menu](screenshots/menu.png)

| # | Mission | What you do |
|---|---|---|
| 1 | **Brushing Mission** | Be the dentist. Use tweezers, a toothbrush, water and a bug zapper to clean a patient's teeth. Each level has a new patient: a kid, a hippo or a baby dragon. |
| 2 | **Sugar Bug Invasion** | Fly left and right and shoot toothpaste bubbles at falling sugar bugs. There are 3 waves, then a boss fight with the Cavity King. |
| 3 | **Snack Storm** | Catch healthy snacks in your basket and dodge the sugary ones. Level 3 brings the Candy Cloud. |
| 4 | **Smile Runner** | Run through town to the Smile Castle (the dentist). Jump over sweets and cavity holes, stomp bugs and collect stars. There are 3 levels, each one faster than the last. |
| 5 | **Cavity Crusader** | A top-down adventure inside a giant mouth. Find the toothbrush, toothpaste and floss to open each door while zapping the bugs that chase you. |

The start screen also cycles through real dental-health tips for kids, like brushing for two minutes and visiting the dentist every 6 months.

| Brushing Mission | Smile Runner |
|---|---|
| ![Brushing Mission](screenshots/brushing-mission.png) | ![Smile Runner](screenshots/smile-runner.png) |
| **Snack Storm** | **Cavity Crusader** |
| ![Snack Storm](screenshots/snack-storm.png) | ![Cavity Crusader](screenshots/cavity-crusader.png) |

## Controls

| Key | Action |
|---|---|
| Mouse / touch | Click buttons, pick and use tools |
| Arrow keys | Move |
| Space / Up arrow | Jump or shoot (depends on the mission) |
| 1 to 5 | Pick a mission from the menu |
| Esc | Back to the menu |
| M | Music on/off |

## How it works

- **Game loop:** `updateGame()` moves everything, and `drawGame()` redraws the whole canvas every frame with `requestAnimationFrame`.
- **Game states:** `start` → `menu` → `playing` → `end`, with fade transitions between screens.
- **One file per mission:** each mission in `missions/` has its own update, draw, click and key functions. `script.js` sends input to whichever mission is running.
- **Drawn with code:** the Knight, the patients, the bugs and the backgrounds are all built from canvas shapes and paths. Effects include particles, screen shake and squash-and-stretch on landings.
- **Side-scrolling camera (Smile Runner):** objects have a position in the world, and the screen shows only the part between `runDistance` and `runDistance + WIDTH`.
- **Works on any screen:** the canvas scales to fit the window, and pointer events make it work with a mouse or a touch screen.
- **Sound:** sound effects and background music, with on/off buttons.

## Run it yourself

Download or clone this repository and open `index.html` in any modern browser. No install and no server are needed.

## Built with

HTML5 Canvas · JavaScript · CSS · about 7,500 lines of code

## Project structure

```
great-smile-rescue/
├── index.html          # page with the canvas
├── style.css           # centers and scales the canvas
├── script.js           # game loop, screens, menu, shared drawing code
├── missions/           # one file per mission
│   ├── brushing.js
│   ├── sugar-bugs.js
│   ├── snack-storm.js
│   ├── smile-runner.js
│   └── cavity-crusader.js
├── assets/             # sound effects and music (.wav)
└── screenshots/
```

## License

**All rights reserved.** This was a university assignment, so it's here to view and play only. Please don't copy it, reuse any part of it, or submit it as coursework. See [LICENSE](LICENSE).
