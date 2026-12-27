# GenX Solutions

The Ion website for GenX Solutions (Pvt) Ltd. includes 10 service pages, 16 interactive project pages, a five-game arcade, a [careers page](https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site/careers/), a [technology catalogue](https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site/technologies/) and a technical SEO heatmap.

## Run locally

Serve `dist/` at the root of an HTTP server. With Python 3 installed, run the following command from the repository root.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the homepage](http://127.0.0.1:8080/), [the project gallery](http://127.0.0.1:8080/#projects), [the arcade](http://127.0.0.1:8080/projects/game/) or [the SEO heatmap](http://127.0.0.1:8080/seo-heatmap/).

## Edit and verify

Use Node.js 22 or later. The page generator and standard checks use only built-in Node modules.

```sh
node build.cjs
node tools/check-workspaces.cjs
node tools/check-careers.cjs
node tools/validate.cjs
```

With FFmpeg and ffprobe installed, run `node tools/validate.cjs --media` to decode the videos and check the model assets.

- Edit homepage markup in `tools/home.html`, service content in `tools/catalog.cjs` and project content in `tools/projects.cjs`, `tools/flows.cjs` and `tools/workspaces.cjs`.
- The scripts, styles, media, fonts and model frames in `dist/` are tracked source assets. Keep them when regenerating the HTML, sitemap and route list.
- For a new deployment domain, set `origin` in `build.cjs` before building. Serve the contents of `dist/` from the domain root.
- Existing videos and turntable images are included. Optional film generation uses `@napi-rs/canvas` 0.1.100 and FFmpeg. See `tools/posters.cjs` for the native dependencies to recreate turntable frames.

## Footer story

The [footer animation](https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site/#story) follows a fictional bakery. Edit the chapter copy in `tools/story.cjs` and rebuild. The illustrations, timing and responsive layout live in `dist/story.js` and `dist/story.css`. The player pauses outside the viewport and starts paused for reduced motion. Select a chapter or use the arrow keys with a chapter focused.

## Publish a vacancy

Edit `tools/vacancies.json`, run `node build.cjs`, check the result locally and deploy the updated `dist/` directory. The list starts empty and accepts general applications. Every entry in this file is public. Keep drafts and applicant information out of Git.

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

The careers page works without a login, database or backend. It posts the chosen role, contact details, consent and one PDF of up to 5 MB to [FormSubmit](https://formsubmit.co/documentation). The receiving inbox is `generationxsolutions3513@gmail.com`, configured in `tools/careers.cjs`. The contact address is public. No email credentials are needed in the site.

- Before receiving real applications, submit a test PDF on the deployed site, open the activation email in the hiring inbox, confirm the form and retest with a harmless file. Check the attachment in the inbox. Repeat activation if requested after changing the recipient or domain.
- A submission redirects to FormSubmit for verification. The return page acknowledges a submission, not inbox delivery. The provider keeps form text for 30 days and excludes file uploads from its archive. GenX should manage inbox retention separately.
- The file checks run in the browser. Treat attachments as untrusted and check them before opening. Avoid putting real applicants’ data in tests, logs or source files.
- `node tools/check-careers.cjs` runs offline and sends no email.

## Technology catalogue

Edit `tools/technologies.cjs` and `tools/technology-marks.json` together. The catalogue contains 520 entries in 26 areas. The homepage loads its own subset of SVG logos. See `dist/assets/marks/NOTICE.txt` for the icon collections and licences.

## Demo data

The project demos use fictional data and browser storage. Reservations, payment examples and device controls are simulations. The brief builder saves or copies a draft on the visitor's device. The SEO heatmap checks pages accessible to the current browser session.
