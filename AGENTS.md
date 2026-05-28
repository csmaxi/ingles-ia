# AGENTS.md

## Commands (pnpm)

| Command | What it does |
|---------|-------------|
| `pnpm dev` | next dev --turbopack |
| `pnpm build` | next build |
| `pnpm lint` | eslint (flat config: `eslint.config.mjs`) |
| `pnpm format` | prettier --write on `**/*.{ts,tsx}` |
| `pnpm typecheck` | tsc --noEmit |

Order: `lint && typecheck` before committing. No test suite exists.

## Framework / toolchain quirks

- **Tailwind v4** — uses `@tailwindcss/postcss` plugin (not v3 config-based). CSS vars in `app/globals.css` via `@theme inline`. The shadcn `tailwind.config` field in `components.json` is intentionally empty.
- **shadcn/ui** — Radix Maia style, Tabler icon library. Add new components: `pnpm dlx shadcn@latest add <name>`. Installed in `components/ui/`.
- **ESLint** — flat config; uses `eslint-config-next` core-web-vitals + typescript presets. Ignores `.next`, `out`, `build`, `next-env.d.ts`.
- **Prettier** — `prettier-plugin-tailwindcss` sorts class attributes automatically. Style: no semi, double quotes, trailing commas, LF.
- **Path alias** — `@/*` maps to project root.
- **Theme** — `next-themes` with class-based dark mode via `<html suppressHydrationWarning>`. Press **D** key to toggle (when not typing in an input/textarea/contenteditable).
- **`cn()`** helper in `lib/utils.ts` — use for class merging via clsx + tailwind-merge.

## Project structure

```
app/              — Next.js App Router pages/layouts
components/       — ui/ (shadcn), theme-provider, shared components
lib/              — utils, data, helpers
hooks/            — React hooks
public/           — static assets
```

## API

- **`POST /api/translate`** — calls Groq (llama-3.3-70b-versatile) to translate single words. Requires `GROQ_API_KEY` env var. Used by `components/add-word-dialog.tsx` on mount. Falls back to manual input if unavailable.

## Env

| Var | Required for |
|-----|-------------|
| `GROQ_API_KEY` | `/api/translate` — get one at https://console.groq.com |

No CI/CD, no tests, no codegen, no migrations.
