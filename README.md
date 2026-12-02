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

## Archetype questionnaire and profiles

The bilingual archetype route (`#journey`) uses 36 everyday statements, with six per page. Every statement has the same five responses, from Not like me (1) to Very much like me (5). Each of twelve themes averages three equally weighted answers. Original statements draw on Carol S. Pearson's archetype framework. These reflection scores have no established psychometric validity.

The current questionnaire is version `archetypes-v3`. Earlier six-theme and twelve-theme story results retain their own versions and scoring. Completed twelve-theme story results remain available in the saved result list and can still be paired with Big Five results. New questionnaires save progress on each answer.

Under **My profile**, select a named Big Five result and a named archetype result belonging to the same person. The named snapshot offers separate Big Five and archetype PDFs and a combined coaching PDF. The combined report uses the correct method for each result version and explores learning activities, work examples and coaching questions. Low questionnaire averages are identified explicitly. Theme-to-facet comparisons require a questionnaire theme average of at least 3.5.

An explicit sharing choice sends the paired original answers and bilingual reports to encrypted Cloudflare D1 storage. After GitHub sign-in approval, the administrator uses **Coach → Open saved profiles** to inspect the original answers, read reports, download PDFs or delete the archived profile.

## Combined career and education suggestions

The combined profile proposes three paths from all eight work groups. For the current everyday archetype questionnaire, the authored ordering rule combines 80% of the existing Big Five task-preference score and 20% of the mean centered ratings of three related archetype themes. All twelve archetypes participate across the candidate groups. The weights and theme-to-task links have no predictive validation and do not represent an occupation-fit percentage. Ties are disclosed.

Each proposed path includes individual occupation examples, Big Five and archetype evidence, subjects to explore, academic and vocational options, a safe introductory activity, and questions about interest, costs, support and local entry requirements. These are broadly described exploration routes. Actual admission and professional requirements depend on the place and program. Earlier story results keep Big Five ordering until the current questionnaire is completed.

The profile page and its downloadable combined report use the same versioned model. The administrator can open a saved profile and see updated suggestions derived from its original answers. Earlier archived reports remain stored with their original content.

## O*NET work-interest integration

The Work interests route (`#interests`) links to the official English/Spanish O*NET Mini Interest Profiler. Participants complete it there and manually copy their six final RIASEC scores, each 0–20, into a named result here. Trait Atlas labels the source as participant-entered and does not receive or verify individual profiler responses. No assessment items or translations are republished. The Persian interface explains the imported results.

A profile can now pair Big Five with work interests, archetypes, or both. The added interest summary can be downloaded as its own PDF and is included in the combined report and private coach archive. Explicit sharing consent covers the selected answer sets and imported score summary. Earlier two-test profiles remain supported.

With an interest result present, the app compares its six-score pattern against official numeric occupational-interest profiles for the 24 occupations in the app's existing catalog using Pearson correlation. Role ordering uses interest similarity; group ordering averages the two leading roles. Exact ties use the earlier authored Big Five/archetype ranking. Flat interest profiles fall back to that earlier rule. This is an authored, unvalidated shortlist, separate from the complete official O*NET career explorer. No interest scores are imputed from personality traits.

The numeric occupation subset comes from O*NET 31.0 Career Interest Types, USDOL/ETA, licensed CC BY 4.0. Numbers are unchanged; selection, grouping, comparisons and explanations are authored by Trait Atlas. See `site/ONET-NOTICE.md` and the source metadata in `site/onet-occupation-interests.mjs`.
