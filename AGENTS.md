<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## UI library

This project uses a **UI library** (`design-system/`: tokens, CSS, React components), not yet a design system. Call it a UI library in docs and handoff notes.

Before writing UI, read `docs/brand.md` (brand values, design principles, 12 binding rules) and `docs/design-system-rules.md` (token tiers, components, lint rules). Run `npm run lint:ds` before committing.
