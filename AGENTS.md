# AGENTS.md

## Language

Write everything in English: code, comments, commit messages, docs and replies. German appears only
in user-facing content and translations (`messages/de.json`, the German page copy and legal texts
under `src/lib/content/`).

## Commits and pushing

Commit in small, logical steps, but **do not push after every commit**. Pushing `main` deploys the
site, so push once a batch of related work is finished and verified (`bun run ci` passes), not per
commit.

Every push to `main` starts a Vercel deployment. Pushing many times in quick succession hits
Vercel's rate limits, and the later CI runs and deployments then fail. Batch several commits into
one push, and wait for that deployment to finish before the next push.

### Commit messages

Every commit must use this exact format:

```
type(scope): What was changed
```

- `type` is one of: `feat`, `fix`, `perf`, `docs`, `style`, `refactor`, `test`, `chore`, `build`, `ci`.
  Use `perf` for changes that only make something faster or lighter.
- `scope` is required and names the affected area (for example `site`, `shop`, `content`, `ui`,
  `i18n`, `deps`, `tests`).
- The description starts with a capital letter, is one line, and says what changed in the past
  tense or imperative: `Add`, `Fix`, `Move`, `Remove`, `Update`.
- No merge-style or free-form messages such as `update`, `wip`, or `fix stuff`.

Examples:

```
feat(shop): Add size selection to the basket drawer
fix(site): Correct the footer language links
docs(readme): Explain the image pipeline
chore(deps): Bump dependencies and pin TypeScript 6.0.3
```

## Changelog

This site has no changelog page and no release notes. Don't add changelog entries, and don't bump
`package.json` versions for releases - `package.json` stays at its current version and features are
committed normally.

## Formatting and linting

Use `bun fmt` to format and `bun lint` to lint; this project uses Bun's built-in tools instead of
Prettier or ESLint. Their options live in `bunfig.toml`, not in separate config files. On
memory-constrained machines run them as `bun --smol fmt` and `bun --smol lint`.

## SvelteKit notes (Kit 3)

- `$app/environment` does not exist; import from `$app/env` (`browser`, `building`, `dev`) and
  `$app/state` (`page`, `navigating`, `updated`).
- `navigating` is never `null` - it is an object of getters that return `null` while idle. Test
  `navigating.to`, not `if (navigating)`.
- Prerendered pages cannot access `page.url.searchParams` (the build fails with
  `url_search_unavailable_prerender`). Guard the initial read with `building`, not `browser`, so
  normal SSR keeps the params: `const params = building ? new URLSearchParams() : page.url.searchParams`.
- `goto(url, { replaceState: true })` is deprecated; use `{ replace: true }`.
- Prefer client-side `goto` for internal links over `window.location.href`, which forces a full
  reload.
- The site is statically prerendered with `adapter-static`; anything that only exists at request
  time has to be guarded for the build.

## Testing and builds

The test suite is Vitest unit and content tests in `tests/` (`bun run test`). Practical hints:

- Use `bun --smol run <script>` for memory-heavy runs (svelte-check, vite, tests) on smaller
  machines.
- Run one heavy job at a time (check, test, build) - don't run several suites in parallel.
- A production `bun run build` leaves the generated paraglide files in build mode; run
  `bun run i18n:compile` before unit tests again or they fail on missing virtual modules.
- Before pushing: `bun run check`, `bun lint`, `bun run format` (or `bun fmt --check`), `bun run test`
  and a `bun run build`.

## Browser previews

When a change needs visual verification, use the in-app preview tools (Code Mode `t3-code-*`
tools), not Playwright or another browser automation library.

1. Start the dev server in the background: `bun --smol run dev` from the repo root
   (`http://localhost:5173/`).
2. Open a preview tab: `preview_open({ url: "http://localhost:5173/", open: true, reuseExistingTab: false })`
   (or `target: { kind: "environment-port", port: 5173 }`). Keep the returned `tabId`.
3. After navigation or actions settle, snapshot: `preview_snapshot({ tabId, includeImage: true, save: true })`
   for a screenshot (save returns a file path). Use `includeImage: false` when only DOM/text/accessibility
   data is needed.
4. Interact with `preview_act` (click/type/press/scroll) using `aria-ref` locators from the snapshot;
   re-snapshot after refs expire (navigation or a new snapshot).
5. Close the tab you opened when done with `t3_preview_close({ tabId })`, and stop the dev server.

For quick non-visual checks, `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/` is
enough; use the browser preview for rendered UI and animation checks.

Every UI change gets a visual check before it is pushed, across viewports, not just the default one:

- Sweep at least a narrow phone (320-360 px wide, portrait), a phone in landscape, a tablet (768 px)
  and a desktop (1280 px) with `preview_resize` (`mode: "freeform"` takes an explicit width and
  height).
- At each size check `document.documentElement.scrollWidth - innerWidth`: it must be 0 on every page
  you touched, or horizontal layout is broken.
- Measure instead of guessing: read element boxes, computed styles and text with `preview_evaluate`,
  and hide or restyle candidates live in the page to pin a culprit down before editing source.
- Common culprits: `auto` grid tracks growing to max-content (force `minmax(0, 1fr)`), `fieldset`'s
  default `min-width: min-content`, absolutely positioned `sr-only` inputs escaping a scroll
  container, and flex items missing `min-w-0`.
- Also check an empty/error state and the page at both ends of its content (few and many rows) where
  the page has lists.
- Report what was measured (viewport, overflow, key boxes), not just "looks fine".
