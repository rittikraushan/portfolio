# Repository Guide for AI Coding Agents

## Project overview

This repository contains Rittik Raushan's personal developer portfolio, hosted at `https://rittikraushan.xyz` on Cloudflare Pages. It showcases professional experience, projects, certificates, verified open-source contributions, and GitHub activity.

The stack is React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, and Oxlint. The site uses a client-side navigation layer and build-time static rendering; it does not require a traditional application server or database.

Preserve the portfolio's minimal monochrome visual identity, existing light/dark themes, responsive navigation, and intentional micro-interactions. Favor targeted improvements over redesigns or unrelated refactors.

## Repository layout

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Application layout, routing, navigation, and theme state |
| `src/main.tsx` | Client entry, hydration, and lazy-loaded route components |
| `src/entry-server.tsx` | Build-time rendering of complete route HTML |
| `src/components/` | Reusable UI, home sections, and dedicated route pages |
| `src/data/portfolio.ts` | Profile, skills, experience, certificates, and projects |
| `src/data/openSource.ts` | Open-source contributions, achievements, and PR metadata |
| `src/utils/seo.ts` | Route metadata, canonical URLs, and structured data |
| `src/utils/githubContributions.ts` | GitHub contribution fetching, validation, caching, and fallback |
| `src/utils/sectionScroll.ts` | Adaptive easing and duration for section navigation |
| `src/utils/localTime.ts` | Visitor-local clock formatting and timezone display |
| `src/index.css` | Global styling, design tokens, and motion/accessibility rules |
| `public/` | Public assets, certificates, crawler files, and deployment configuration |
| `scripts/` | Prerendering, production preview, stars/contribution updates, and regression tests |
| `.github/workflows/` | CI, Lighthouse auditing, and stars/contribution automation |

## Development and verification

Use Node.js 26, matching the current GitHub Actions workflows, and npm. Use the committed `package-lock.json` for reproducible installations.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript checks |
| `npm run lint` | Run Oxlint |
| `npm run build` | Type-check, build client/server bundles, and prerender static routes |
| `npm test` | Run regression tests against the generated production build |
| `npm run preview` | Serve the production build locally at `http://127.0.0.1:4173` |

Before completing changes that affect application code, run:

```sh
npm run lint
npm run build
npm test
```

Run the build before tests: the regression suite reads generated files in `dist/`. For UI changes, also inspect the production preview at mobile and desktop widths, in both themes, and navigate with a keyboard. For performance-sensitive changes, run Lighthouse or use `.github/workflows/lighthouse.yml`.

Report commands actually run, failures, and any checks that could not be completed. Do not invent Lighthouse scores or claim browser verification when no browser audit ran. Documentation-only changes do not require rebuilding the application unless they affect build or deployment instructions.

## Engineering standards

- Follow existing component patterns, TypeScript types, naming conventions, and Tailwind utility classes. Prefer clear, focused changes over premature abstraction.
- Avoid introducing dependencies when the platform or existing stack already provides the needed functionality. Keep `package.json` and `package-lock.json` synchronized when dependencies change.
- Keep route components lazy-loaded on the client while maintaining complete build-time HTML. Browser APIs must be safe during static rendering; avoid accessing `window`, `document`, or `localStorage` unconditionally at module scope or during server rendering.
- Handle loading, empty, offline, malformed-response, stale-cache, and error states explicitly. Validate data at external boundaries and clean up listeners, timers, and observers.
- Use shared data sources for repeated facts, contribution counts, and metadata. Do not fabricate GitHub activity, contribution details, credentials, metrics, endorsements, or professional experience.
- Update `OSS_SUMMARY.lastUpdated` only when the curated open-source contribution records are reviewed or changed. Do not advance it for unrelated builds or automatic star updates.
- Preserve existing user changes. Do not delete, overwrite, regenerate, or reformat unrelated files. Do not commit, push, deploy, or change repository settings unless requested.
- Treat `dist/`, `node_modules/`, and generated cache files as build artifacts. Change source files instead of editing generated output directly.

## Routing, SEO, and production behaviour

Supported routes are `/`, `/experience`, `/open-source`, `/certificates`, and `/projects`. Unknown routes use the custom 404 page.

- Keep route titles, descriptions, canonical URLs, Open Graph/Twitter metadata, sitemap entries, and JSON-LD consistent with the visible content.
- Preserve complete route HTML without JavaScript and valid client hydration. Use real anchor links for navigation to pages or external resources; preserve browser history and standard link behavior.
- Preserve measured sticky-header offsets, adaptive section scrolling, cancellation on user input, and correct active navigation states. Do not reintroduce fixed navigation timers or assume a single header height.
- If adding or removing a route, update routing, the prerender route list, SEO metadata, crawler discovery files as appropriate, and regression tests together.
- Preserve a real HTTP 404 for unknown routes, the generated `404.html`, and its `noindex` directive. Do not introduce catch-all HTTP 200 rewrites for missing pages.
- Keep security and cache configuration in `public/_headers` compatible with all production resources. Verify actual Cloudflare response headers after deployment rather than assuming local tests prove production behavior.

## Accessibility and user experience

- Use semantic HTML, meaningful headings, labelled controls, visible keyboard focus, and descriptive links. Prefer native interactive elements.
- Preserve the skip link, keyboard navigation, theme behavior, active navigation semantics, and accessible GitHub date inspection.
- Respect `prefers-reduced-motion`; keep sound, continuous motion, and the cursor pet optional. Avoid continuous background work and pause animations when they are not visible.
- Keep the hero clock in the visitor's browser timezone, distinct from the profile location. Render a neutral placeholder during static rendering and pause clock updates while the tab is hidden.
- Ensure responsive layouts remain usable at narrow widths. Check wrapping, horizontal overflow, touch targets, contrast in both themes, and content visibility without hover.
- Keep images optimized, specify useful dimensions and appropriate alternative text, and reserve high-priority loading for critical assets.

## Security and privacy

- Never commit credentials, API tokens, environment files, private keys, or sensitive personal information. Treat everything in `public/` as publicly accessible.
- Do not expose server-side credentials in the client bundle. Keep GitHub automation tokens within GitHub Actions secrets and grant workflows only the permissions they require.
- Do not weaken CSP, framing protections, or other security headers to work around a bug without a documented, justified reason. Avoid introducing unsanitized HTML and unsafe URL handling.
- Respect the contribution API cache and timeouts; use real data or an explicit unavailable state. Avoid unnecessary third-party requests, tracking, and data collection.
- Follow [SECURITY.md](SECURITY.md) for reporting vulnerabilities. Do not disclose secrets, sensitive evidence, or unresolved vulnerability details in public PRs or issues.

## Pull requests and code review

Make repository updates on a dedicated branch and submit them through a pull request targeting `main`. Never commit or push changes directly to `main`. If branch creation is unavailable, keep the changes uncommitted and provide the maintainer with the branch and PR commands. Obtain the maintainer's approval before committing or pushing changes, and leave merging to the maintainer.

Keep pull requests focused and describe the problem, proposed change, impact, and verification performed. Update tests when behavior changes; update documentation when commands, architecture, or deployment expectations change.

When reviewing a PR:

1. Prioritize actionable correctness, security, accessibility, SEO, hydration, and production reliability regressions.
2. Inspect error paths and edge cases, especially API failures, missing data, unknown routes, mobile layouts, and reduced motion.
3. Flag incompatible build/deployment changes, new dependencies without justification, weakened security controls, and stale or misleading portfolio claims.
4. Provide specific file/line references, observable impact, and a practical fix. Distinguish blocking defects from non-blocking suggestions.
5. Avoid cosmetic nitpicks, speculative issues without evidence, and duplicating checks already enforced by tooling unless there is a meaningful impact.

The maintainer retains final authority over merges, releases, public content, and architectural decisions.
