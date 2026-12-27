# GenX Solutions

The Ion website for GenX Solutions (Pvt) Ltd. includes 10 service pages, 16 interactive project pages, a five-game arcade, a [careers page](https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site/careers/), a [technology catalogue](https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site/technologies/) and a technical SEO heatmap.

## React and Vite

Use Node.js 22.12 or newer. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The dev server renders each route with the same React components used by the production build. Try `/#projects`, `/projects/game/`, `/technologies/` and `/seo-heatmap/` directly.

## Build and verify

```sh
npm run lint
npm test
npm run test:media
npm run preview
```

- `npm test` creates a fresh production build, hydrates the output in jsdom, exercises the demos and careers checks, and validates links, markup, the technology catalogue and SEO metadata. It runs offline after dependency installation. Canvas and browser media APIs are simulated in the component tests.
- `npm run test:media` uses FFmpeg and ffprobe against the built site to decode the videos and check the model assets.
- `npm run build` alone writes the static site to `dist/`. Deploy that directory at the domain root on a host that serves directory index files. The output is ignored by Git. No Node server is required in production.
- `tools/render.jsx` renders 30 public pages plus the SEO heatmap. `src/client.jsx` loads the matching page component and hydrates it. A direct visit to any existing URL works without an SPA rewrite. The heatmap is publicly accessible but excluded from the sitemap.
- Set the canonical `origin` in `src/content/site.js` for a different domain before building. The same route data drives metadata, robots.txt, sitemap.xml and the heatmap.

## Edit the site

- Pages live in `src/pages/`. Shared navigation and project briefs live in `src/layout/`. Home previews are in `src/home/`, service labs in `src/services/`, and demo workspaces and the arcade in `src/projects/`.
- Edit service copy in `src/content/catalog.js`, project content in `src/content/projects.js` and `src/content/flows.js`, and the carousel in `src/content/scenes.js`.
- Styles, videos, fonts and model frames live under `public/`. The build copies them unchanged. React effects mount and dispose of the drawing engines in `src/graphics/`.
- Existing videos and turntable images are included. Optional film generation uses `@napi-rs/canvas` 0.1.100 and FFmpeg. See `tools/posters.cjs` for the native dependencies to recreate turntable frames. Rebuild after generating new assets.

## Footer story

The [footer animation](https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site/#story) follows a fictional bakery. Edit the chapter copy in `src/story/Footer.jsx` and rebuild. The illustrations, timing and responsive layout live in `src/story/animation.js` and `public/styles/story.css`. The player pauses outside the viewport and starts paused for reduced motion. Select a chapter or use the arrow keys with a chapter focused.

## Publish a vacancy

Edit `tools/vacancies.json`, run `npm run build`, check the result locally and deploy the updated `dist/` directory. The list starts empty and accepts general applications. Every entry in this file is public. Keep drafts and applicant information out of Git.

A vacancy can use the following fields. Replace the example values with a real opening before publishing.

```json
[
  {
    "id": "example-role",
    "title": "Example role",
    "department": "Engineering",
    "location": "Colombo, Sri Lanka",
    "arrangement": "Hybrid",
    "contract": "Full-time",
    "description": "Describe the work.",
    "requirements": "List the required skills.",
    "salary": "",
    "deadline": ""
  }
]
```

Give each role a unique lowercase ID with hyphens. Share its link as `/careers/#job-example-role`. Salary and deadline are optional. Use `YYYY-MM-DD` for the last day to apply in Sri Lanka. The browser hides expired positions and checks the date again at submission. To withdraw a vacancy completely, remove it from the JSON list, rebuild and redeploy.

## CV delivery

The careers page works without a login, database or backend. It posts the chosen role, contact details, consent and one PDF of up to 5 MB to [FormSubmit](https://formsubmit.co/documentation). The receiving inbox is `generationxsolutions3513@gmail.com`, configured in `src/careers/rules.js`. The contact address is public. No email credentials are needed in the site.

- Before receiving real applications, submit a test PDF on the deployed site, open the activation email in the hiring inbox, confirm the form and retest with a harmless file. Check the attachment in the inbox. Repeat activation if requested after changing the recipient or domain.
- A submission redirects to FormSubmit for verification. The return page acknowledges a submission. Check the inbox to verify delivery. The provider keeps form text for 30 days and excludes file uploads from its archive. GenX should manage inbox retention separately.
- The file checks run in the browser. Treat attachments as untrusted and check them before opening. Avoid putting real applicants’ data in tests, logs or source files.
- `node --import tsx --test tests/careers.test.jsx` runs offline and sends no email.

## Technology catalogue

Edit `src/content/technologies.js` and `src/content/technology-marks.json` together. The catalogue contains 520 entries in 26 areas. The homepage loads its own subset of SVG logos. See `public/assets/marks/NOTICE.txt` for the icon collections and licences.

## Demo data

The project demos use fictional data and browser storage. Reservations, payment examples and device controls are simulations. The brief builder saves or copies a draft on the visitor's device. The SEO heatmap checks pages accessible to the current browser session.
