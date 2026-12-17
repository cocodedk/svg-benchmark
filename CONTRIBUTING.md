# Contributing to SVG Drawing Benchmark

## Local Setup
1. Install `git`, `bash` and Python 3 (standard library only, no packages).
2. To run a model you also need `pi-box` logged in to OpenCode Go.
3. Clone the repository; there is nothing to build.

## Install Git Hooks
```
./scripts/install-hooks.sh
```

The hooks are `pre-commit` (runs `scripts/check.sh`), `commit-msg` (Conventional Commits) and `pre-push` (pushes only to `github.com/cocodedk`, no force-push or deletion of `main`).

- `core.hooksPath` is per-checkout config and is not committed: a fresh clone has no active hooks until you run the installer.
- `git push --no-verify` bypasses the hooks by design. It stops accidents, not malice; do not use it, fix the cause instead.
- Pushes from CI or the GitHub web UI do not run the hooks; branch protection covers `main` there.

## Build and Test Commands
```
scripts/check.sh                      # the whole check, same as CI
python3 scripts/stats.py <model>      # rebuild <model>/stats.json from its run logs
scripts/run-model.sh <model>          # run one model on PROMPT.md (needs pi-box)
```

## Drawings are model output
- Never hand-edit a drawing or a `stats.json`. Run the model again instead.
- A drawing is self-contained: no external scripts, images, fonts or links, and no URL other than the two SVG namespaces. `scripts/check.sh` enforces it.
- To add a model: create its folder, run `scripts/run-model.sh <model>`, then list it in `README.md` and on the site.
- `PROMPT.md` is shared by every model; changing it makes earlier runs incomparable, so open an issue first.

## Coding Style
- Bash scripts start with `set -euo pipefail` (or `set -eu` for `sh`); Python uses the standard library only.
- A number or string that means something is a named constant, defined once.
- Keep files small and focused: code files stay under 200 lines.
- No Google Fonts, CDN scripts or other third-party resources on the site.

## PR Checklist
- [ ] `scripts/check.sh` passes.
- [ ] Manual test completed for changed functionality.
- [ ] Updated docs if behavior changed.

## Local Git Setup
Run once after cloning:

```bash
git config pull.rebase true          # rebase on pull instead of merge commit
git config core.autocrlf input       # normalize CRLF → LF on commit (macOS/Linux)
git config push.autoSetupRemote true # git push without needing -u the first time
git config init.defaultBranch main   # default branch name for new repos
```

Windows contributors use `core.autocrlf true` instead of `input`.

## Branch Naming
The branch prefix matches the Conventional Commit type of the PR, in kebab-case. Never commit directly to `main`: always open a PR.

| Branch prefix | Conventional Commit type | Example |
|---|---|---|
| `feature/` | `feat:` | `feature/add-new-model` |
| `fix/` | `fix:` | `fix/stats-sum-of-runs` |
| `chore/` | `chore:` | `chore/update-dependencies` |
| `docs/` | `docs:` | `docs/update-contributing` |
| `refactor/` | `refactor:` | `refactor/split-check-script` |
| `ci/` | `ci:` | `ci/add-dependabot` |
