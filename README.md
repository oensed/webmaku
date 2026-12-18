# webmaku

**A small, lightweight web engine for danmaku (bullet hell) games, written in pure JavaScript and HTML5.**

![pages-build-deployment](https://img.shields.io/github/actions/workflow/status/oensed/webmaku/pages%2Fpages-build-deployment)
[![MIT License](https://img.shields.io/github/license/oensed/webmaku)](LICENSE)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000)](#)
[![HTML](https://img.shields.io/badge/HTML-%23E34F26.svg?logo=html5&logoColor=white)](#)

**Tested on:** [![Google Chrome](https://img.shields.io/badge/Chromium-4285F4?logo=GoogleChrome&logoColor=white)](#) [![Microsoft Edge](https://custom-icon-badges.demolab.com/badge/Microsoft%20Edge-2771D8?logo=edge-white&logoColor=white)](#)

**Live Demo** - [oensed.github.io/webmaku-showcase/](https://oensed.github.io/webmaku-showcase/)

## Features

- **Zero dependencies:** Built with vanilla JavaScript and HTML5 Canvas.
- **Easy configuration:** Game parameters, patterns, and entities are separated into `config.js`.
- **Lightweight core:** Compact game loop and bullet-hell mechanics housed in `engine.js`.
- **Ready for the web:** Runs directly in any modern browser without a build step.

## Project Structure

```
webmaku/
├── index.html    # Main entry point and canvas setup
├── engine.js     # Core game loop, rendering, and collision logic
├── config.js     # Game settings, bullet patterns, and entity stats
├── player.png    # Player sprite
├── boss.png      # Boss sprite
├── LICENSE       # MIT License
└── README.md     # Project documentation
```

## Getting Started

1. **Clone the repository:**

   ```bash
   git clone https://github.com/oensed/webmaku
   cd webmaku
   ```

2. **Run the project:**
   Since there is no build step required, you can simply open `index.html` in your browser.

## Controls

- **Arrow Keys:** Move player
- **Z:** Shoot
- **Shift:** Focus mode (slow movement & visible hitbox)

## Configuration

You can customize gameplay behavior by editing `config.js` (e.g., player speed, hitbox size, boss health, and bullet wave patterns).

## Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/oensed/webmaku/issues).

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
