# Arcade Sports

Quick retro arcade mini-games for the in-between moments: **volleyball**, **tennis** and **padel**, right inside VS Code.

<p align="center">
  <img src="docs/menu.png" alt="The Arcade Sports menu, with three cards: volleyball, tennis and padel" width="360">
</p>

Builds, installs, tests, a slow download: sometimes you just wait. Arcade Sports opens in a side panel, plays in a minute and gets out of your way when you are ready to go back to work.

## Features

- **Three sports, one tiny game each.** Every sport has its own court colors and its own rules.
- **Easy to pick up.** Slide your racket left and right, return the ball, and beat the CPU. No tutorial needed.
- **Scores that matter.** Three lives, a score, and a personal hi-score saved for each sport.
- **Instant pause.** Click, press Space, or just move the mouse away.
- **Retro look.** Pixel art, neon colors and scanlines.
- **Private and offline.** No network access and no telemetry.

## Getting started

1. Click **Arcade Sports** in the status bar (bottom left), or run **Arcade Sports: Play** from the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).
2. Pick a sport with the mouse, or press `1`, `2` or `3`.
3. Play!

## The sports

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/volleyball.gif" alt="Volleyball: a sand court with a red net" width="250"><br>
      <b>Volleyball</b>
    </td>
    <td align="center" width="33%">
      <img src="docs/tennis.gif" alt="Tennis: a green court with blue lines and a white net" width="250"><br>
      <b>Tennis</b>
    </td>
    <td align="center" width="33%">
      <img src="docs/padel.gif" alt="Padel: a light blue court with dark blue lines and glass walls" width="250"><br>
      <b>Padel</b>
    </td>
  </tr>
</table>

The look is the same in all three, but the game is not. The court, the net and the rules change:

|                               | Volleyball                              | Tennis                 | Padel                          |
| ----------------------------- | --------------------------------------- | ---------------------- | ------------------------------ |
| **Court**                     | Sand, with a red net                    | Green, with blue lines | Light blue, with glass walls   |
| **Bounces before the racket** | None: the ball must not touch the floor | One at most            | One at most                    |
| **Walls**                     | No                                      | No                     | Yes, on the sides and the back |
| **Ball outside the lines**    | Out                                     | Out                    | The walls keep it in           |

## How a match works

You play at the bottom of the court, against the CPU at the top.

- **Score a point** when the CPU cannot return the ball. **Lose a life** when you cannot. The match ends after three lives.
- **Where the ball meets your racket decides the shot.** The middle sends it straight and deep. The edge sends it wide and short, and a very short shot can bounce twice before the CPU gets there (a drop shot). Be careful: in volleyball and tennis, a wide angle can send the ball out.
- **It keeps getting harder.** The ball gets faster with every return, and the CPU gets quicker with every point you win.
- **Every point ends with a message**: a cheer when it is yours, and what went wrong when it is the CPU's.

## Controls

| Action                       | How                                                                      |
| ---------------------------- | ------------------------------------------------------------------------ |
| Move the racket              | `←` `→` or `A` `D`, or the mouse                                         |
| Pause and continue           | `Space` or a click. The game also pauses when the mouse leaves the court |
| Pick a sport in the menu     | Click it, or press `1`, `2` or `3`                                       |
| Play again after a game over | `Space` or `Enter`, or the button                                        |
| Back to the menu             | `Esc` or the **Menu** button                                             |

## Privacy

Arcade Sports runs entirely on your machine. It makes no network requests and collects no data. The only thing it saves is your hi-score for each sport, which VS Code keeps in its own local storage for the extension.

## Good to know

- The game lives in an editor panel. If you hide that panel's tab, VS Code unloads it, and a match in progress starts over when you come back. Your hi-scores are kept.

## Requirements

VS Code 1.85 or later. Nothing else.

## Contributing

Issues and pull requests are welcome at [github.com/pdrollucas/arcade-sports](https://github.com/pdrollucas/arcade-sports).

To run it from source (Node.js 22 or later):

```
git clone https://github.com/pdrollucas/arcade-sports.git
cd arcade-sports
npm install
npm run compile
```

Then open the folder in VS Code and press `F5` to start a second VS Code window with the extension loaded.

| Command          | What it does                                    |
| ---------------- | ----------------------------------------------- |
| `npm run watch`  | Recompiles when you save a file                 |
| `npm test`       | Runs the unit tests                             |
| `npm run lint`   | Checks the code, including the layer boundaries |
| `npm run format` | Formats the code with Prettier                  |

The game logic (`webview/game`) has no knowledge of the screen, so it can be tested on its own. The drawing lives in `webview/render` and the pages in `webview/ui`.

## License

[MIT](LICENSE)
