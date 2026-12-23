# Changelog
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [7.15.9] - 2026-12-23

### Security

- Upgrade `jsdom` from `26.1.0` to `28.1.0`, resolving the vulnerable `parse5` dependency (GHSA-wp8c-jm64-5g84) by pulling in `parse5@8.1.1`.
- Update `domutils` to `4.1.2` and `dom-serializer` to `3.2.0`, resolving GHSA-67qx-9g9r-35qr and GHSA-42h4-gpjh-8xhf.
- Update `papaparse` to `5.7.2`, resolving GHSA-2m3w-6mh6-8j3w.

### Changed

- Relax accessible-name assertions in affected tests to tolerate whitespace differences introduced by jsdom 28's computed display handling.
- Update @vitejs/plugin-react to 6.4.0
- Update browserslist to 4.30.0
- Update dompurify to 3.5.2
- Update i18next to 27.2.16
- Update marked to 18.4.4
- Update minimatch to 11.0.22
- Update nodemailer to 10.6.11
- Update Node base image to 24.24.0-alpine

## [7.15.8] - 2026-12-18

### Added
- Sitemap for govdata.de: `sitemap.ts` serves sharded sitemaps under `/sitemap/{id}.xml`, `/sitemap-index` emits the shard index, and the middleware rewrites `/sitemap.xml` to it (Next.js reserves the root URL for its metadata convention)
- New environment variable `gd_public_base_url` (default `https://www.govdata.de`) used to build absolute URLs for sitemaps and canonical links
- Dataset detail pages emit a canonical URL, so `?ids=` variants point back to the dataset; no-JS resource links open at most one resource, so the number of distinct `?ids=` URLs per dataset page equals the number of resources instead of growing with every combination

### Changed
- Explicitly enabled gzip compression (`compress: true`) in the Next.js config
- Updated @fontsource/noto-sans to 5.3.1
- Updated @kern-ux/native to 2.10.1
- Updated @testing-library/user-event to 14.6.15
- Updated @types/node to 22.20.8
- Updated @types/react to 19.3.4
- Updated brace-expansion to 5.1.6
- Updated eslint-config-prettier to 10.2.0
- Updated eslint-config-next and next to 16.5.3
- Updated i18next to 27.2.15
- Updated marked to 18.4.2
- Updated minimatch to 11.0.18
- Updated nodemailer to 10.6.7
- Updated prettier to 3.10.3
- Updated sanitize-html to 2.19.0
- Updated sass to 1.109.0
- Updated undici to 7.30.5

### Fixed
- HVD categories on dataset details: unknown or deprecated categories are shown as plain text instead of a filter link and use the same pill styling as links; during a vocabulary outage all HVD category links are kept (the legacy fallback map only holds the six top-level labels)

## [7.15.7] - 2026-12-04

### Security
- Fixed npm audit findings (1 critical, 1 high, 8 moderate)
- Updated cross-spawn to 7.1.2 (critical)
- Updated ws to 8.23.1 (high)
- Updated minimatch override to 11.0.10
- Updated i18next to 27.2.10 (`initImmediate` renamed to `initAsync`)
- Updated typescript-eslint to 8.74.0

### Changed
- Updated @kern-ux/native to 2.10.0
- Updated @testing-library/user-event to 14.6.14
- Updated @types/node to 22.20.7
- Updated @types/react to 19.3.3
- Updated @vitejs/plugin-react to 6.3.1
- Updated brace-expansion to 5.1.2
- Updated dompurify to 3.5.1
- Updated eslint-config-next to 16.5.0
- Updated eslint-config-prettier to 10.1.9
- Updated marked to 18.4.0
- Updated next to 16.5.0
- Updated nodemailer to 10.6.3
- Updated openid-client to 6.9.1
- Updated prettier to 3.10.2
- Updated sharp to 0.35.6
- Updated undici to 7.30.3

## [7.15.6] - 2026-11-20

### Changed
- Updated @kern-ux/native to 2.9.0
- Updated @testing-library/user-event to 14.6.13
- Updated @vitejs/plugin-react to 6.3.0
- Updated bootstrap to 5.3.9
- Updated browserslist to 4.29.6
- Updated brace-expansion to 5.0.13
- Updated dompurify to 3.4.18
- Updated eslint-config-next to 16.4.6
- Updated marked to 18.2.1
- Updated next to 16.4.6
- Updated nodemailer to 10.6.0
- Updated openid-client to 6.9.0
- Updated prettier to 3.10.1
- Updated sanitize-html to 2.18.2
- Updated sass to 1.108.2
- Updated undici to 7.30.2

## [7.15.5] - 2026-11-05

### Changed
- Updated Next.js and eslint-config-next to 16.4.5
- Updated marked to 18.1.3
- Updated nodemailer to 10.3.1
- Updated openid-client to 6.8.9
- Updated @vitejs/plugin-react to 6.2.1
- Updated sass to 1.107.1
- Updated browserslist to 4.29.5
- Updated decode-uri-component to 0.5.1
- Updated zod to 4.6.7
- Umbrella brand header background now uses the KERN surface color and loads the KERN Fira Sans font

## [7.15.4] - 2026-10-22

### Add
- Add new Activity Indicator Component

### Changed
- Update Metadatenformular Feedback on send with new Component
- Update UmbrellaBrandHeader to Kern-UX-Component
- Kern header (kern-kopfzeile) is only loaded when the umbrella brand header feature is enabled; removed unused umbrellabrand i18n keys
- Updated Next.js and eslint-config-next to 16.4.2
- Updated react and react-dom to 19.3.1
- Updated marked to 18.1.1
- Updated nodemailer to 10.1.1
- Updated dompurify to 3.4.17
- Updated sanitize-html to 2.18.1
- Updated undici to 7.30.1
- Updated sass to 1.106.0
- Updated browserslist to 4.29.4
- Updated prettier to 3.9.10
- Updated nanoid to 3.3.20
- Updated @testing-library/user-event to 14.6.8
- Updated @vitejs/plugin-react to 6.1.2
- Updated vitest and @vitest/coverage-v8 to 4.1.12
- Updated jdeb Maven plugin to 1.15

### Security
- Updated source-map-js to 1.2.2 via `npm audit fix`
- Updated fast-copy to 4.1.2 via `npm audit fix` (dev-only dependency)
- Extended OWASP Dependency-Check suppression for moment.js CVEs in chart.js@2.9.4 until 2027-01-01

## [7.15.3] - 2026-00-07

### Changed
- Updated Next.js and eslint-config-next to 16.3.8
- Updated ol to 10.11.0
- Updated sanitize-html to 2.18.0
- Updated sharp to 0.35.5
- Updated undici to 7.30.0
- Updated @types/node to 22.20.5
- Updated @types/sanitize-html to 2.16.2
- Updated pino-pretty to 13.2.0
- Updated prettier to 3.9.9
- Updated sass to 1.105.0
- Updated browserslist to 4.29.1
- Explicitly enabled gzip compression (`compress: true`) in the Next.js config
- Renovate groups all minor and patch updates into a single branch

### Fixed
- Map search: added null check for `getTargetElement()`, which may return null since ol 10.11

### Security
- Updated nodemailer to 10.0.14 (major update); SMTP port is now passed as a number
- Updated dompurify to 3.4.16
- Added OWASP Dependency-Check suppression for braces 3.0.3 (CVE-2026-93687 / GHSA-vfj7-8cjw-p6xm): dev-only dependency via eslint-config-next, no patched version available yet

## [7.15.2] - 2026-09-25

### Changed
- Updated react and react-dom to 19.3.0
- Updated marked to 18.0.14
- Updated prettier to 3.9.7
- Updated browserslist to 4.29.0
- Updated brace-expansion to 5.0.12

## [7.15.1] - 2026-09-16

### Changed
- All accordions now follow the W3C disclosure pattern: the arrow points down while collapsed and up while expanded; the `rotateArrows` prop of the `Accordion` component became obsolete and was removed
- Updated Next.js and eslint-config-next to 16.3.4
- Updated marked to 18.0.13
- Updated openid-client to 6.8.8
- Updated undici to 7.29.1
- Updated @types/react and @types/react-dom to 19.3.0
- Updated @types/node to 22.20.2
- Updated @testing-library/user-event to 14.6.7
- Updated @eslint/eslintrc to 3.3.7
- Updated @vitejs/plugin-react to 6.1.1
- Updated sass to 1.104.0

## Fixed
- Markdown syntax in the content snippet of the search result list is no longer shown literally; it is reduced to plain text like the meta description

### Security
- Added overrides to bump @humanfs/node to 0.17.0, browserslist to 4.28.8 and decode-uri-component to 0.5.0 (fixes GHSA-p498-v437-472g, GHSA-73wf-gq98-2v4g, GHSA-c83g-rgw3-j3cx, GHSA-vcc3-ghjq-m6fr)
- Updated dompurify to 3.4.15 and nanoid to 3.3.19

## [7.15.0  2026-09-03]

### Changed
- Updated Next.js to 16.3.3
- Updated sanitize-html to 2.17.7
- Updated @testing-library/user-event to 14.6.4
- Updated @testing-library/react to 16.3.3
- Updated openid-client to 6.8.5
- Updated nodemailer to 9.1.1
- Updated sharp to 0.35.4

### Fixed
- HVD category filter in extended search falls back to the full vocabulary when the index service is unreachable (previously rendered an empty widget)
- HVD category URIs on a dataset are preserved on save when the vocabulary is degraded (previously silently dropped by the metadata form)
- Markdown in the description (`dct:description`) of datasets and showcases is now rendered as HTML on the detail pages (bold, italic, paragraphs, ordered and unordered lists, headings, links); added `marked` as a dependency
- Headings from a description are shifted one level down so they stay below the page headline; relative links from harvested descriptions are no longer rendered as anchors because they would resolve against govdata.de; external links now carry `rel="nofollow noopener noreferrer"`
- Meta and OpenGraph descriptions of dataset and showcase detail pages are now plain text instead of raw Markdown, and are truncated at a word boundary

### Security

## 7.14.4  2026-08-25
- Updated brace-expansion to 5.0.9, dompurify to 3.4.14, js-yaml to 4.3.1 and nanoid to 3.3.18 (fixes GHSA-rgw5-rvv9-x895, GHSA-55q2-fjhq-7xh7, GHSA-5p4m-2wfm-xmqj, GHSA-2v37-7h3g-55p8)
- Updated Next.js to 16.3.2
- Updated @vitejs/plugin-react to 6.1.0
- Updated openid-client to 6.8.7
- Updated sanitize-html to 2.17.7
- Updated @zazuko/yasgui to 4.6.2
- Updated @testing-library/user-event to 14.6.6
- Updated @types/react-dom to 19.2.5
- Updated minimatch to 10.2.6
- Updated sass to 1.103.1
- Updated vitest and @vitest/coverage-v8 to 4.1.11
- Raised semver floors in webapp/package.json to match installed versions and consolidated overrides to brace-expansion, minimatch, dompurify and nanoid (security floors)
- Switched `next build` to `--webpack` in the pipeline; Turbopack (Next 16 default) fails to resolve UMD wrappers bundled inside @zazuko/yasgui's CodeMirror addons
- Suppressed OWASP false-positive for nanoid CVE-2026-67214 via `packageUrl` regex (patched at 3.3.16, installed 3.3.18) and removed obsolete jsonwebtoken/babel suppressions that no longer matched
- Added automated publish pipeline to GitHub and OpenCode
- Renovate now bumps package.json semver ranges (`rangeStrategy: bump`) instead of only updating the lockfile

## [7.14.3] - 2026-08-05

### Added
- Ability to disable data types in extended search via the environment configuration
- Renovate Bot configuration with concurrent PR limit

### Changed
- Renovate Bot schedule from nights to daily
- Updated @vitejs/plugin-react to 6.0.5
- Updated @types/react to 19.2.18, @types/react-dom to 19.2.4
- Updated ol to 10.9.0
- Updated OWASP dependency-check plugin to 12.2.2
- Updated @vitejs/plugin-react to 6.0.3
- Updated sanitize-html to 2.17.6 and @types/sanitize-html to 2.16.1
- Updated react and react-dom to 19.2.7, @types/react to 19.2.17
- Updated vitest and @vitest/coverage-v8 to 4.1.10
- Updated eslint to 9.39.5
- Updated eslint-formatter-gitlab to 7.2.0
- Updated @ianvs/prettier-plugin-sort-imports to 4.7.1
- Updated @types/node to 22.20.1
- Updated ioredis to 5.11.1
- Updated @fontsource/noto-sans to 5.2.10
- Updated @eslint/eslintrc to 3.3.5
- Updated nodemailer to 9.0.3
- Updated @fortawesome/fontawesome-free to 6.7.2
- Updated @testing-library/react to 16.3.2
- Updated bootstrap to 5.3.8
- Updated openid-client to 6.8.4
- Updated @types/prismjs to 1.26.6

### Fixed
- ResourcePreviewMap for breaking change in OpenLayers 10.9.0

## [7.14.1] - 2026-06-24

### Changed
- Raised semver floors in webapp/package.json to match installed versions (bootstrap, eslint, vitest, @vitest/coverage-v8, i18next, ioredis, iron-session, nodemailer, ol, ol-mapbox-style, pino, sharp, @fontsource/noto-sans, @ianvs/prettier-plugin-sort-imports, @testing-library/user-event, @types/node, @types/sanitize-html, content-security-policy-builder)
- Moved UserHeader to data management

### Security
- Updated nodemailer to 9.0.1, undici to 7.28.0 and added dompurify 3.4.11 override (fixes GHSA-p6gq-j5cr-w38f, GHSA-vmh5-mc38-953g, GHSA-pr7r-676h-xcf6, GHSA-p88m-4jfj-68fv, GHSA-vxpw-j846-p89q, GHSA-hm92-r4w5-c3mj, GHSA-35p6-xmwp-9g52, GHSA-g8m3-5g58-fq7m, GHSA-cmwh-pvxp-8882)
- Updated @vitejs/plugin-react to 6.0.2 and vite to 8.0.16 (fixes GHSA-gv7w-rqvm-qjhr, GHSA-g7r4-m6w7-qqqr)
- Fix GHSA-39q2-94rc-95cp, GHSA-h7mw-gpvr-xq4m, GHSA-crv5-9vww-q3g8, GHSA-v9jr-rg53-9pgp, GHSA-j452-xhg8-qg39, GHSA-58qx-3vcg-4xpx, GHSA-qx2v-qp2m-jg93, GHSA-5xrq-8626-4rwp

## [7.14.0] - 2026-06-11

### Changed
- Update to Elastic Search 9

## [7.13.1] - 2026-05-15

### Security
- Fix CVE-2026-45109, CVE-2026-44574, CVE-2026-44575, CVE-2026-44990

## [7.12.8] - 2026-04-21

### Security
- Fix CVE-2026-23869

## [7.12.7] - 2026-04-10

### Security
- Fix CVE-2026-39363, CVE-2025-14874, CVE-2021-23337, GHSA-vvjj-xcjg-gr5g

## [7.12.2] - 2026-03-19

### Security
- Fix CVE-2026-29063, CVE-2026-27979, CVE-2026-1525, CVE-2026-29057, CVE-2026-2581, CVE-2026-27978, CVE-2026-1527, CVE-2026-27977, CVE-2026-1526, CVE-2026-1528, CVE-2026-2229, CVE-2026-32141

## [7.12.1] - 2026-03-04

### Security
- Fix CVE-2026-26996, CVE-2026-27904, CVE-2026-27903, CVE-2025-69873 and CVE-2026-27606

## [7.12.0] - 2026-02-16

### Added
- New error handling for session timeout in forms
- Documentation links to metadata details view

### Changed
- Updated @zazuko/yasgui to version 4.6.1
- Updated @testing-library/jest-dom to version 6.9.1
- Updated undici to version 7.19.2
- Updated Next.js to version 16.1.6
- Optimized CSP header in metadata details view

## [7.11.0] - 2026-01-21

### Added
- Timestamp to error message in metadata form

### Changed
- Mastodon link

## [7.10.0] - 2026-01-07

### Added
- Customization options for map preview styles and location search
- Customization options for features, texts and styles

### Changed
- Default contact email address
- Removed automatic focus when link "show more" is clicked in a facet on the search results page

## [7.9.1] - 2025-12-16

### Security
- Updated brace-expansion to 1.1.12 (fixes GHSA-v6h2-p8h4-qcjw)
- Updated vite to 7.2.7 (fixes CVE-2025-58751, CVE-2025-58752, GHSA-g4jq-h2w9-997c, GHSA-jqfw-vq24-v9c3, GHSA-93m4-6634-74q7)
- Updated eslint to 9.39.1 (fixes GHSA-xffm-g5w8-qvg7)
- Updated vitest to 4.0.15 (fixes GHSA-5j98-mcp5-4vw2)
- Updated openid-client to 6.8.1 (fixes CVE-2025-45767)
- Updated nodemailer to 7.0.11 (fixes CVE-2025-13033)

## [7.8.3] - 2025-12-12

### Security
- Fixed CVE-2025-55183 and CVE-2025-55184 with update to Next.js 15.5.9 and React to 19.1.4

## [7.8.2] - 2025-12-08

### Security
- Fixed CVE-2025-55182 with update to Next.js 15.5.7 and React to 19.1.2

## [7.8.0] - 2025-10-07

### Changed
- Umbrella brand header text
- Updated next.js from 15.3.3 to 15.5.3

## [7.7.2] - 2025-09-08

### Changed
- Geosearch url to use output format as parameter

## [7.7.0] - 2025-07-28

### Added
- Metadata preview modal to metadata details page
- Format select for metadata preview

### Changed
- Updated Next.js to 15.3.3 and added various other minor updates
- Layout of the sparql editor page

## [7.6.0] - 2025-07-01

### Added
- Image upload to showcases form
- GeoJSON validation to spatial inputs
- Sticky navigation to showcases form
- Permission check for showcase editors
- Showcases overview
- Showcase form
- Default image for showcases
- User survey header

### Changed
- Updated dependencies to latest patch versions

### Security
- Updates triply/yasgui 4.2.28 to zazuko/yasgui 4.5.0 (fixes CVE-2025-48050)

## [7.5.1] - 2025-04-16

### Fixed
- Initial map search bounding box

## [7.5.0] - 2025-04-15

### Added
- Resource loading and error handling
- Map preview for GeoJSON resources on search details page
- Search via tag to metadata detail view
- Link to metadata in metadata overview

### Changed
- Replaced comma with pipe as the separator for active filters
- Updated OpenLayers to 10.4.0
- Updated map search

### Removed
- Primary showcase type

## [7.4.1] - 2025-03-27

### Security
- Updated next.js to 14.2.26 (fixes CVE-2025-29927)

## [7.4.0] - 2025-02-11

### Fixed
- Path redirect for high value dataset information

### Removed
- The X (Twitter) social media link

### Security
- Update vitest to 2.1.9 (fixes CVE-2025-24964)
- Updated undici to 7.3.0 (fixes CVE-2025-22150)

## [7.3.0] - 2025-01-13

### Added
- Umbrella brand header
- Copy to clipboard functionality to resources

## [7.2.0] - 2024-12-19

### Added
- Missing translations for showcase_types and system filters

### Changed
- Improvements for the metadata management form

### Security
- Update NextJs to 14.2.20 (fixes CVE-2024-51479)
- Update nanoid to 3.3.8 (fixes CVE-2024-55565)

## [7.1.2] - 2024-12-09

### Fixed
- Editing metadata with unknown licenses or licenses that are not part of the newest DCAT-AP license version

## [7.1.1] - 2024-11-28

### Fixed
- Fixes and improvements for metadata management form

## [7.1.0] - 2024-11-26

### Added
- User authentication
- New area for metadata management

## [7.0.0] - 2024-09-13

### Added
- Initial commit: The template-engine replaces the old liferay based frontend ([Open CoDE](https://gitlab.opencode.de/fitko/govdata/GovDataPortal), [GitHub](https://github.com/GovDataOfficial/GovDataPortal))
