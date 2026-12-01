# Trait Atlas

[Open the coaching workspace](https://dutch-panda.github.io/trait-atlas/)

A browser-based Big Five assessment for career exploration and coaching. Participants can pause between questions, finish the assessment, explore example roles, and download a personal PDF. Participant reports and scoring run locally without a model, account, API key, or external PDF service.

## Assessment and interpretation

The [full public-domain IPIP inventory](https://ipip.ori.org/newNEOFacetsKey.htm) has 300 statements, five domains, and 30 facets. The app reverses negatively keyed responses and reports means on a 1–5 scale. These scores describe self-reported tendencies. Career cluster suggestions draw on editorial rules and example tasks, and have no validated predictive meaning for hiring or student selection.

## Data

Participants can keep multiple named drafts in their browser. On completion, they choose whether to submit their named form and all 300 original answers for administrator review or keep their results on the device. Submitted forms and reports are encrypted in Cloudflare D1. Invited coaches receive a separate coaching report. A personal encrypted backup uses its own recovery key.

The main coach opens **Coach → Verify coach identity → Administrator inbox** to review submitted forms and results. The private workspace key still applies to an invited coach’s workspace. Older private backups and previously shared report-only records retain their original access.

The Persian questionnaire is a project translation without independent psychometric validation. The interface and new Persian reports use the self-hosted Vazirmatn font. Its Open Font License is in `site/fonts/OFL.txt`.

## Development and deployment

Serve the static frontend with `python3 -m http.server 8000 --directory site`. On localhost the assessment, scoring, and PDF downloads work without backend setup. Production storage accepts browser requests from the configured Pages origin.

Pushes to main publish the site directory through the GitHub Pages Actions workflow. The database and Worker deploy separately. From the worker directory run `npx wrangler d1 migrations apply big-five-coaching-responses --remote` and `npx wrangler deploy` with an authorized Cloudflare account. For a new installation create a D1 database, replace its ID in the Worker configuration, set the allowed Pages origin, and update the endpoint in site/config.mjs.

Run the storage integration test using `node --test worker/storage.test.mjs` with a current Node release supporting node:sqlite. The vendored pdf-lib license is in site/vendor.

## Lantern Quest and profiles

The bilingual Lantern Quest route (`#journey`) is a 24-scene story game using twelve archetype names from Carol S. Pearson's framework. Each scene explains its setting. Choices give two points to a main theme and one to a related theme, with equal opportunities for all twelve themes. Results disclose ties and show the choices behind each score. This original reflection game has no established psychometric validity. Earlier six-theme results remain readable with their original scoring.

Name each journey and download its archetype report. Under **My profile**, select a completed Big Five session and a completed second-edition journey belonging to the same person, then create a named snapshot. The profile offers three PDFs: Big Five, archetypes, and combined coaching review. The combined report explores agreements, differences, learning activities, example occupations, and a two-week plan while keeping the two scoring systems separate.

Local tests and profiles stay on the device. An explicit sharing choice sends the profile, both original answer sets, and bilingual reports to encrypted Cloudflare D1 storage. After the existing GitHub sign-in approval, the main administrator uses **Coach → Open saved profiles** to inspect reports and original responses, download PDFs, or delete the archived profile. Separate test submissions remain managed in their own inbox.

For backend installation apply all Worker migrations, including `0006_integrated_profiles.sql`, before deploying. Reuse the existing encryption secret so earlier stored records remain readable.
