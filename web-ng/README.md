# web-ng: Angular front end for "Georgia Grew"

Angular 22 port of the scrollytelling page (standalone components, signals, zoneless).
The data comes only from `public/data/story.json`, written by `../etl/build_story_data.py`.

```bash
npm ci
npm start              # dev server on http://localhost:4200
npm run test:ci        # unit tests (Vitest)
npm run build:pages    # production build for GitHub Pages (/georgia-grew/)
```

## Layout

```
src/content/            en.json, ka.json (all page copy), steps.json (scroll steps → chart scenes)
                        also read by ../etl/check_story_text.py
src/app/core/           DataService (story.json), LanguageService (EN/KA), ScrollService (active step),
                        motion token, projection model, story.json types
src/app/charts/         one component per chart type, D3 inside an Angular-owned <g>;
                        chart-frame (sticky figure + data table), scenes.ts (step → highlights, titles, tables)
src/app/sections/       hero, story, future ("Choose a future"), explorer, methods, footer
src/styles.css          the prototype's CSS, unchanged (global: the copy is injected with [innerHTML])
```
