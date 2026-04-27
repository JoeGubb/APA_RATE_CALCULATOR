# APA Crew Rate Calculator

A web app that calculates day rates and overtime for film/commercial crew based on the APA (Advertising Producers Association) Recommended Terms for Engaging Crew on Commercials, effective 1 September 2025.

## Deploy to Netlify (easiest method)

### Option A: Drag & drop a built version

If you want the absolute fastest path, you can build locally and drag the result to Netlify:

```bash
npm install
npm run build
```

Then go to https://app.netlify.com/drop and drag the `dist/` folder onto the page. You'll get a public URL in seconds.

### Option B: Deploy from this folder via GitHub (recommended for updates)

1. Create a new repo on GitHub and push this folder to it.
2. In Netlify, click **Add new site → Import an existing project**.
3. Pick GitHub, authorize, and select your repo.
4. Netlify will auto-detect the settings from `netlify.toml`. Just click **Deploy**.
5. Once it's live, you can rename the site (e.g. `apa-calc.netlify.app`) under **Site configuration → Change site name**.

### Option C: Netlify CLI (no GitHub needed)

```bash
npm install
npm install -g netlify-cli
netlify deploy --build --prod
```

Follow the prompts. First run will ask you to log in and create the site.

## Local development

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

## Add to phone home screen (iOS / Android)

Once deployed, open the URL in Safari (iOS) or Chrome (Android), then:
- iOS: Share → "Add to Home Screen"
- Android: Menu (⋮) → "Add to Home screen"

It'll behave like a native app.

## Tech

- Vite + React 18
- Tailwind CSS
- Lucide icons
- Fonts loaded from Google Fonts (Bodoni Moda + IBM Plex Mono)
