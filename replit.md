# johnnynel.com on Replit

Johnny Nel's personal site: Home, Blog and Brand kit. Plain HTML, CSS and JavaScript, built by one Node script. There are no packages to install and there is no database.

## How it runs

- Run button: `PORT=5000 npm start` builds the public site into `dist/` and serves it in Preview. Restart after source edits to rebuild. Outside Replit, `npm start` defaults to port 3000.
- Deployment: Cloud Run, build `node build.mjs`, run `node server.mjs`. This is already set in `.replit`.
- Optional Secret: `YOUTUBE_API_KEY`, used only by `npm run refresh`.

## Before you change anything

- Edit `src/`, `posts/`, `data/` and `build.mjs`. Never edit `dist/` or `packed/`: the build replaces them.
- Run `npm run check` after a change. It should report no problems.
- Keep it free of packages and frameworks.
- Text sizes are shared by all pages and set at the top of `src/css/site.css`.
- Every time articles are supplied for installation, follow the [blog release checklist](README.md#blog-release-checklist) without another reminder. Start from `posts/_template.md`, complete the per-article SEO/AEO/GEO and metadata checks, then verify the whole batch, including shared icons and tracking. Report results and any steps still outstanding.
