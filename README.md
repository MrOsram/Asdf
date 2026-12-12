# LaLaMoz — The Four Trials

A cinematic onboarding and character-profile experience built with Next.js, React, Framer Motion, and Tailwind CSS. This repository is configured for **static export to GitHub Pages**.

## Run locally

```bash
npm ci
npm run dev
```

Open the local Next.js URL shown in the terminal. Type-check and lint before publishing:

```bash
npm run typecheck
npm run lint
npm run build
```

`npm run build` creates the static site in `out/`. The Pages workflow also builds that directory and deploys it when changes reach `main` (or when manually dispatched from GitHub Actions).

## GitHub Pages behavior

The workflow automatically sets the project-site base path from `GITHUB_REPOSITORY`, so the site and artwork work under `https://<owner>.github.io/<repository>/`. The site profile is **browser-session only**: no server/API or database is deployed; registration does not upload the name, phone number, or trial results. A profile disappears when its browser session ends or storage is cleared.

The original cinematic key art and character portraits plus the supporting SVG illustrations are self-contained under `public/images/` and work without external image services. GitHub Pages is already configured to deploy using GitHub Actions.
