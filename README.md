<h1 align="center">Rittik Raushan | Portfolio</h1>

<p align="center">
  Personal developer portfolio featuring open-source contributions, projects,<br />
  certifications, and live GitHub activity.
</p>

<p align="center">
  <a href="https://rittikraushan.xyz"><strong>Live site</strong></a> ·
  <a href="https://github.com/rittikraushan">GitHub</a> ·
  <a href="https://linkedin.com/in/rittikraushan">LinkedIn</a> ·
  <a href="LICENSE">MIT License</a>
</p>

## Overview

A personal portfolio for Rittik Raushan, an open-source contributor and B.Tech CSE (AI & ML) student. Built with React, TypeScript, Vite, and Tailwind CSS, the site is pre-rendered at build time and hosted on Cloudflare Pages without an application server or database.

## Features

| Area | Details |
| :--- | :--- |
| **Open source** | Verified contributions, pull request history, language filters, achievements, and repository stars. |
| **Projects** | GitHub DevTools, GaanaBazaar, and the portfolio itself, with architecture previews and project links. |
| **Experience & certificates** | Experience details and verified credentials with direct certificate links. |
| **GitHub activity** | Live contribution chart, accessible date inspection, and validated cached or saved fallback data. |
| **User experience** | Responsive monochrome design, light and dark themes, adaptive smooth navigation, local timezone clock, and social previews. |
| **Accessibility & discovery** | Keyboard navigation, reduced-motion support, pre-rendered routes, structured data, crawler files, and a custom 404 page. |

## Tech stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, TypeScript |
| Build & rendering | Vite 8, static pre-rendering |
| Styling & icons | Tailwind CSS v4, Lucide React |
| Typography | [Self-hosted WOFF2 fonts](public/fonts/README.md) |
| Quality & testing | Oxlint, TypeScript, Node.js test runner, Lighthouse |
| Hosting & automation | Cloudflare Pages, GitHub Actions |

## Getting started

Requires **Node.js 26** and **npm**, matching the CI environment.

```bash
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173).

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run Oxlint |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Type-check, build, and pre-render the production site |
| `npm test` | Run regression tests against the production build |
| `npm run preview` | Serve the production build with local security headers and 404 handling |

Run the production checks in order:

```bash
npm run lint
npm run build
npm test
```

To inspect the production build, run `npm run preview` and open [127.0.0.1:4173](http://127.0.0.1:4173).

## Project structure

```text
.github/
  workflows/       # CI, Lighthouse, and data updates
public/            # Static assets, certificates, SEO and deployment files
scripts/           # Build scripts, production preview and regression tests
src/
  components/      # UI components and route pages
  data/            # Portfolio and contribution records
  utils/           # SEO, data fetching, scrolling and UI helpers
  App.tsx          # Layout, navigation and theme
  main.tsx         # Client entry and hydration
  entry-server.tsx # Build-time rendering
```

## Deployment

The portfolio is hosted on Cloudflare Pages. Use the repository's production branch with the following configuration:

| Setting | Value |
| :--- | :--- |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Build environment | Node.js 26 |

The build generates complete HTML for `/`, `/experience`, `/projects`, `/certificates`, and `/open-source`, plus `404.html` for missing routes. After deployment, verify the live security headers, HTTP 404 response, and production navigation.

Cloudflare Web Analytics is enabled through the Pages dashboard. The security policy in `public/_headers` permits the analytics script and reporting origins; no manually embedded tracking script is needed.

## Automation

| Workflow | Trigger | Purpose |
| :--- | :--- | :--- |
| [Portfolio CI](.github/workflows/ci.yml) | Push, pull request | Lint, production build, and regression tests |
| [Lighthouse audit](.github/workflows/lighthouse.yml) | Pull request, manual | Mobile and desktop audit reports |
| [Update Repository Stars](.github/workflows/update-stars.yml) | Odd-numbered dates at 00:15 UTC (05:45 IST), manual | Refresh `public/stars.json` |
| [Update GitHub Contributions](.github/workflows/update-contributions.yml) | Daily at 00:45 UTC (06:15 IST), manual | Refresh `public/contributions.json` |
| [Dependabot](.github/dependabot.yml) | Weekly | npm and GitHub Actions dependency updates |

Both snapshot workflows commit only when their data changes, queue behind each other on the same branch, and rebase before each of up to three push attempts. Write access is scoped to the respective job; no separate personal access token is required. Repository policies and branch protection must permit the intended bot commits. Verify that automated updates also trigger a Cloudflare deployment.

The contribution chart and GitHub preview share a one-hour browser cache and a validated 365-day snapshot. If the live API is unavailable, they show the newest valid cached or saved data with its original timestamp. Failed snapshot updates retain the previous valid file.

The open-source PR list is maintained in `src/data/openSource.ts`. Update `OSS_SUMMARY.lastUpdated` when reviewing or changing those records; the contribution totals are derived from the records automatically.

## Contributing & security

Keep changes focused, follow the [repository guide](AGENTS.md), and run the production checks before submitting a pull request.

Report security vulnerabilities privately using the [security policy](SECURITY.md).

## License

Copyright © 2026 Rittik Raushan. Released under the [MIT License](LICENSE). Bundled third-party fonts are distributed separately under the SIL Open Font License 1.1.
