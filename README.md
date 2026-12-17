# SVG Drawing Benchmark

A test bench that compares how open-weight AI models draw human faces and hands. Every model gets the same prompt ([`PROMPT.md`](PROMPT.md)) and draws six views twice: once as hand-written SVG and once as SVG built by plain JavaScript. Each model's working time and token use is recorded next to its drawings.

- **Models:** `deepseek-v4-pro`, `deepseek-v4.1-flash`, `glm-5.4`, `kimi-k3.1-pro`, `minimax-m4`, all through OpenCode Go, run with `pi-box` at maximum thinking.
- **Views:** `face-front`, `face-three-quarter`, `face-profile`, `hand-palm`, `hand-back`, `hand-side`.

## Website

- [English](https://svg.cocode.dk/)
- [فارسی (Persian)](https://svg.cocode.dk/fa/)

## Features

- One shared prompt, so every model is judged on the same task.
- Twelve drawings per model: six views as hand-written SVG (`<model>/svg/<view>.svg`) and six as JavaScript that builds the SVG with `document.createElementNS` (`<model>/js/<view>.html`).
- The prompt asks for 512×512 drawings that are self-contained (no external scripts, images, fonts or links) and signed with date, model and effort.
- Time and token use per model in `<model>/stats.json`: `input`, `output`, `cacheRead`, `cacheWrite`, `totalTokens`, `cost`, `seconds` (summed over all runs of that model) and `runs`.
- A repository check (`scripts/check.sh`) that every drawing is well-formed XML and has no outside URL or `<script src>`.

## Run a model

Needs `pi-box` logged in to OpenCode Go, and Python 3 for the statistics.

```sh
mkdir -p glm-5.4            # the model's folder, if it is new
scripts/run-model.sh glm-5.4
```

The script runs the model on `PROMPT.md` inside `<model>/`, appending the date, the model name and the effort (`max`). The model writes its twelve files to `<model>/svg/` and `<model>/js/`. If OpenCode Go reports a usage limit, the script waits and resumes (up to eight tries), telling the model to keep the files it already wrote.

Each try leaves `run-<n>.jsonl` (the model's JSON events) and `run-<n>.time` in the folder; git ignores both. After every try `scripts/stats.py` adds them up into `<model>/stats.json`. To rebuild it by hand:

```sh
python3 scripts/stats.py glm-5.4
```

## Check the repository

```sh
scripts/check.sh
```

It checks that scripts parse and compile, every `*/svg/*.svg` is well-formed XML, no drawing links to anything but the two SVG namespaces, and every `stats.json` is valid JSON. CI runs the same script. To run it before each commit and to guard pushes, run `scripts/install-hooks.sh` once after cloning.

## Architecture

```
PROMPT.md                 the one prompt every model gets
<model>/svg/<view>.svg    hand-written SVG drawing
<model>/js/<view>.html    page whose JavaScript builds the SVG
<model>/stats.json        tokens, cost and time over the model's runs
scripts/                  runner, statistics, checks, hook and repo setup
website/                  the site, English and Persian
.github/                  CI, Pages deploy, templates
.githooks/                pre-commit, commit-msg, pre-push
```

| Part | Tech |
|---|---|
| Runner | Bash, `pi-box`, OpenCode Go |
| Statistics and checks | Python 3 standard library |
| Drawings | Plain SVG, plain JavaScript |
| Site | Plain HTML, CSS and JavaScript; fonts self-hosted, no CDN |
| CI and hosting | GitHub Actions, GitHub Pages |

## Author

**Babak Bandpey** — [https://cocode.dk](https://cocode.dk) | [LinkedIn](https://linkedin.com/in/babakbandpey) | [GitHub](https://github.com/cocodedk)

## License

Apache-2.0 | © 2026 [Cocode](https://cocode.dk) | Created by [Babak Bandpey](https://linkedin.com/in/babakbandpey)
