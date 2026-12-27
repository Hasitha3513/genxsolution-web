# GenX Solutions

The Ion website for GenX Solutions (Pvt) Ltd. includes 10 service pages, 16 interactive project pages, a five-game arcade and a technical SEO heatmap.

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
node tools/validate.cjs
```

With FFmpeg and ffprobe installed, run `node tools/validate.cjs --media` to decode the videos and check the model assets.

- Edit homepage markup in `tools/home.html`, service content in `tools/catalog.cjs` and project content in `tools/projects.cjs`, `tools/flows.cjs` and `tools/workspaces.cjs`.
- The scripts, styles, media, fonts and model frames in `dist/` are tracked source assets. Keep them when regenerating the HTML, sitemap and route list.
- For a new deployment domain, set `origin` in `build.cjs` before building. Serve the contents of `dist/` from the domain root.
- Existing videos and turntable images are included. Optional film generation uses `@napi-rs/canvas` 0.1.100 and FFmpeg. See `tools/posters.cjs` for the native dependencies to recreate turntable frames.

## Demo data

The project demos use fictional data and browser storage. Reservations, payment examples and device controls are simulations. The brief builder saves or copies a draft on the visitor's device. The SEO heatmap checks pages accessible to the current browser session.
