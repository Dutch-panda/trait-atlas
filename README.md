# Trait Atlas

[Open the coaching workspace](https://dutch-panda.github.io/trait-atlas/)

A browser-based Big Five assessment for career exploration and coaching. Participants can pause between questions, finish the assessment, explore example roles, and download a personal PDF. Reports and scoring run locally without a model, account, API key, or external PDF service.

## Assessment and interpretation

The [full public-domain IPIP inventory](https://ipip.ori.org/newNEOFacetsKey.htm) has 300 statements, five domains, and 30 facets. The app reverses negatively keyed responses and reports means on a 1–5 scale. These scores describe self-reported tendencies. Career cluster suggestions draw on editorial rules and example tasks, and have no validated predictive meaning for hiring or student selection.

## Data

Drafts are stored in the browser. Participants can choose to save a completed assessment to Cloudflare D1. The browser encrypts it with AES-GCM and shows a private recovery key. Recovery and deletion both require this key. Clearing browser data removes the local draft and key. To erase both copies, delete the cloud copy first. A participant can send a named result through a coach invitation. The Worker stores separate encrypted English and Persian coaching documents. Opening them requires a private workspace key and a recent GitHub workflow approval from the designated account whose public email matches the Worker secret COACH_EMAIL. Participants can keep multiple named sessions. The Persian inventory is a project translation without independent psychometric validation.

## Development and deployment

Serve the static frontend with `python3 -m http.server 8000 --directory site`. On localhost the assessment, scoring, and PDF downloads work without backend setup. Production storage accepts browser requests from the configured Pages origin.

Pushes to main publish the site directory through the GitHub Pages Actions workflow. The database and Worker deploy separately. From the worker directory run `npx wrangler d1 migrations apply big-five-coaching-responses --remote` and `npx wrangler deploy` with an authorized Cloudflare account. For a new installation create a D1 database, replace its ID in the Worker configuration, set the allowed Pages origin, and update the endpoint in site/config.mjs.

Run the storage integration test using `node --test worker/storage.test.mjs` with a current Node release supporting node:sqlite. The vendored pdf-lib license is in site/vendor.
