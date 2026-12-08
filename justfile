# atopos development tasks.
#
# This file names commands; CLAUDE.md holds the reasons. Keep it that way.

set shell := ["bash", "-euo", "pipefail", "-c"]

# List the recipes.
default:
    @just --list

# oxfmt, whole repo.
format:
    bun run format

# oxfmt without writing -- what CI runs.
format-check:
    bun run format -- --check

# oxlint, then eslint.
lint:
    bun run lint

# svelte-check.
check:
    bun run check

# vite build: validates data/ and prerenders to build/.
build:
    bun run build

# vitest. `run` is baked in: bare vitest watches on a TTY.
test *ARGS:
    bun run test -- run {{ARGS}}

# Everything CI runs, in CI's order.
ci: format-check lint check build test

# vite dev server.
dev:
    bun run dev

# Serve the production build from build/.
preview:
    bun run preview
