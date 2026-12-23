# Dorchester 101: comprehensive improvement plan

**Planning assessment · 20 December 2026**

## Scope and confidence

This plan is based on inspection of the repository, its README, launch checklist, routes, test inventory, and selected implementation files. It is not a live production, visual, accessibility, legal, privacy, performance, security, or content-verification audit. Recommendations describe opportunities and checks, not assertions that existing features are broken. No residents or providers were interviewed, dependencies installed, tests run, or external facts independently verified for this plan. Existing strengths include substantial automated tests, multilingual coverage, source and freshness work, privacy controls, and a documented launch checklist. Build on these rather than starting over.

## 1. Product strategy: make the goal narrower and more useful

**Proposed mission:** Help Dorchester residents find a trustworthy next step for essential needs, in their preferred language, with minimal data collection and without requiring an account.

The current product combines a resource directory, housing guidance and calculators, transportation, weather, news, neighborhood information, personalization, offline features, and a desktop app. This breadth is ambitious but competes for a small team's attention. Prioritize **correctness and successful referrals over feature count**. A smaller, dependable set of essential services is more valuable than an expansive but aging directory.

### Decisions for the owner

1. Confirm the primary audience: residents seeking immediate assistance, people planning ahead, community workers helping residents, or all three with explicit priorities.
2. Define geographic scope: Dorchester first, with clearly labeled nearby/Boston-wide and remote services; do not imply every organization serves every resident.
3. Pick three initial jobs: find food today; understand housing options or urgent housing help; contact the right health, legal, or benefits service. Validate these with residents before treating them as definitive.
4. Decide whether news, market trends, neighborhood profiles, badges, extensive theming, and the Windows app advance those jobs enough to justify their ongoing operational and accessibility costs. Keep, simplify, move behind secondary navigation, or retire based on evidence—not aesthetic preference.
5. Define a minimal service promise: free to use; no account required; source and verification status visible; clear uncertainty; no promise of availability, eligibility, legal outcomes, or emergency response.
6. Recruit an accountable operator and a small resident/provider advisory group; compensate language and accessibility reviewers where possible.

### Measure outcomes without surveillance

- **North star:** proportion of research participants who can identify an appropriate, current next step for a realistic need. Establish a baseline through moderated tests, then set an improvement target with the team.
- Secondary measures: task completion and time, incorrect referrals, accessibility barriers, translation comprehension, stale high-risk records, correction time, and provider-confirmed coverage.
- Operational measures: percentage of high-priority records reviewed within their assigned review window; median time to triage a correction; broken or degraded feeds; successful backups and restore drills.
- Never treat clicks as proof that a resident received help. Avoid collecting sensitive need, location, search terms, or personal outcomes by default. If optional analytics are used, honor existing opt-in and verify actual production behavior; use aggregate, low-cardinality events with retention and access rules.

## 2. Immediate priorities: trust and real-world safety

### P0 — before any major launch or expansion

1. **Finish the existing launch checklist** in `docs/LAUNCH-CHECKLIST.md`: identify a real operator and monitored private contact, complete appropriate counsel and operator review, check production consent traffic, configure and verify scheduled checks, and exercise an actual Windows installer if distributing one.
2. **Triage the freshness backlog** using `docs/DATA-REVIEW.md`. Start with emergency contacts, immediate food, shelter, legal/housing crisis, and health. Assign a named owner and due date to every critical unresolved item. Do not change a verification date merely because a URL responded.
3. **Check high-consequence statements** with qualified local reviewers. Separate informational screening from eligibility determinations; direct people to official providers for current rules and individualized advice.
4. **Test emergency presentation:** 911 and relevant crisis services should be easy to find, with accurate jurisdiction and service availability verified from primary sources. Clearly distinguish emergency services, non-emergency help, and ordinary referrals; avoid a design that implies the site monitors requests or can dispatch help.
5. **Make uncertainty actionable:** for unknown hours, holiday schedules, accessibility, eligibility, languages, waitlists, and availability, show “not confirmed” rather than guessing. Say when and how to confirm. Do not equate a successful HTTP check with a provider verification.
6. **Create a correction workflow** with a monitored channel that does not require a GitHub account and does not publish sensitive information. Keep the existing issue option for non-sensitive technical corrections if useful; explicitly warn against submitting personal or crisis details publicly.

### Data governance model

Each resource should have a stable ID; provider and program name; service type; address or remote/phone-only designation; service area; contact and official source URL; eligibility, cost, languages and accessibility with explicit unknown states; hours and exceptions; verification method, reviewer, verified date, review due date; and publication status. Distinguish **source publication date**, **retrieval date**, and **human verification date**. Store only necessary reviewer metadata and avoid personal resident information.

Introduce a simple state machine: draft → needs verification → published → due for review → stale/temporarily unconfirmed → archived. Define who can approve each transition, when to hide a dangerous claim versus retain an explicitly stale record, and what evidence is required. Never auto-promote records to verified. Keep audit history and reversible changes. Review cadence should be risk-based and agreed with operators: e.g., frequent review for crisis contacts and walk-in hours, less frequent review for stable background material, with immediate review on credible reports. These are proposed policies, not claims about current practice.

Track provider outreach, refusals, inaccessible sources, source conflicts and unresolved discrepancies. Give organizations a low-friction way to correct their own listings while retaining editorial verification. Publish a plain-language methodology and coverage limitations; avoid implying a comprehensive census of services.

## 3. Resident journeys and information architecture

### Homepage (`src/app/page.tsx`)

- Test a task-first first screen: a short statement of purpose, a prominent search field, and three or four plain-language actions such as food, housing, health and other help. Include emergency guidance without making the page alarming.
- Audit the eleven configurable homepage sections for resident value, payload, accessibility, and cognitive load. Default to fewer sections; preserve customization for people who use it. Keep emergency information independent of optional widgets.
- Distinguish timely action from background information: live warnings and immediate needs first; market indicators, news, badges and decorative field notes lower or secondary if testing supports it.
- For each panel, specify loading, empty, stale, offline, partial and error states. A refresh time must say what refreshed and must not imply that underlying facts were reverified. In the homepage, news and market data load independently; verify that timestamps and failed-panel messaging communicate their separate status.
- Test the first screen at 320 CSS pixels, 200% and 400% zoom, with large text, reduced motion, slow network, screen readers, and first-time visitors unfamiliar with Dorchester.

### Navigation, search and orientation

- Consolidate routes around resident tasks, not internal data structures. Review potential overlap among `/resources`, `/directory`, `/food`, `/map`, `/tools`, and housing routes; either explain differences or combine entry points while preserving redirects and deep links.
- Give each page one clear heading, a short purpose statement, consistent breadcrumbs where helpful, and clear next steps. Provide an accessible text alternative to map-based discovery.
- Make search tolerant of spelling, abbreviations, synonyms, translated terms, and common needs (“food today,” “eviction help”). Show category, service area, language, and freshness in results. Include a safe fallback when nothing matches, and test that search never silently excludes relevant results because content is in another language.
- Filters should expose selection state and result counts to assistive technology, have a visible reset, and avoid treating unknown attributes as negative. Test filters with no JavaScript if graceful fallback is a requirement.
- Maintain linkable resource details, semantic URLs where feasible, and stable IDs for flyers and partners; don't expose private search or location data in URLs.

### Resource detail and referrals

- Use one reusable detail pattern across directory, food and map: what the service offers, who may qualify, address/remote status, contact, hours with timezone and exceptions, cost, languages, accessibility, verification date, primary source, and next action.
- Make telephone numbers and addresses actionable, but explain when a directions link opens a third party. Offer printable/shareable summaries without sensitive prefilled text. Never infer current service capacity from opening hours.
- For uncertain or seasonal services, prominently label what is unconfirmed and suggest a safe alternate route. Phone-only providers must not appear as walk-in destinations; test this invariant across map and API clients.
- Provide a quick “Was this information wrong?” pathway with topic selection and optional details. Explain whether anyone will respond and expected review timing; do not advertise response times until staffed.

## 4. Detailed feature recommendations

### Housing and financial tools (`/affordable-housing`, `/projects`, `/market-trends`, `/tools`)

- Distinguish an actual open application or waitlist from a development project, general directory listing, and educational example. Show official application link, deadline/time zone, status, last checked date, household-size assumptions, and whether external applications are required, when known.
- For AMI/income and rent-burden tools, show geography, data year, household-size input, formula, gross-versus-net assumptions, rounding, and limitations. Separate an indicative bracket from actual eligibility. Validate boundaries, missing values, unusual household sizes, yearly updates, accessibility and localized formatting. Do not collect or send income/household data unless explicitly necessary and disclosed.
- Surface urgent eviction or housing instability support separately from long-range affordable housing search. Review legal and benefits copy with qualified local experts and show source, date, and caveats.
- For projects, separate proposed, approved, under construction and completed, and clearly date status. Unit totals and affordability commitments are not automatically available apartments. Mark absent imagery as absent, maintain permissions and source attribution.
- For ACS and HUD displays, identify geographic scope, data vintage, source and limitations; where applicable explain estimates and uncertainty. Never label county statistics as neighborhood-specific. Ensure snapshots, caches, failed updates and live data are distinguishable.

### Food, health, benefits and community services

- Separate free pantry, meal, community fridge, paid market, referral service and seasonal offering. Avoid suggesting that a paid market or warehouse is a free walk-in pantry.
- Support “call first,” unknown ID requirements, holiday exceptions and eligibility uncertainty. Consider an “open now” filter only where the schedule is sufficiently verified, and exclude unknown schedules from affirmative results rather than representing them as closed.
- Make accessibility and language data specific and verified; avoid guaranteeing wheelchair access, interpreter availability, wait times or benefit eligibility from a generic provider description.
- For guides and FAQs, organize by resident questions, explain how to start and what documents may be needed without requiring documents for browsing, and link to authoritative sources. Add review ownership and next-review dates to high-consequence content.

### Map and transit (`/map`, `src/components/map`, `/api/mbta`)

- Ensure every mapped service can also be found in a list with equivalent information. Test keyboard controls, focus return from sheets, screen-reader labels, touch targets, zoom, contrast, high-density pins and reduced-motion behavior.
- Use different visuals and accessible labels for live vehicle positions, static service locations, and estimated/fallback information. Label stale or partial predictions and explain that headway estimates are not schedules.
- Show location permission as optional, explain what it does, and provide manual starting points or external directions. Do not transmit precise location to analytics. Check mapping providers' attribution, terms, caching rules and actual data flows.
- Verify coordinate provenance and avoid mapping non-destinations. Test outages, unavailable tiles, offline behavior, missing GPS, stale alerts, closed stops, and links across mobile platforms.

### Weather, alerts and news

- Keep official alert text, severity, issuing authority, time and geography clear. If a fallback cannot provide alerts, say so prominently; never imply “no alerts” when alert data is unavailable. Separate recommendations from official directives.
- Label forecast freshness and provider; make detailed untranslated content's language visible. Review clothing advice as general information rather than health or safety advice.
- Deduplicate news, show publisher and publication date, distinguish a snapshot from current coverage, and respect publisher licensing and translation terms. Avoid implying that a machine-translated headline is official. Provide sensible empty and source-failure states.

### Neighborhood content, accessibility tools, settings and personalization

- Keep neighborhood profiles clearly distinct from verified service records. Audit boundaries, community representation, descriptions, image rights, captions and alternative text with residents; avoid treating one narrative as definitive.
- Keep settings understandable and discoverable. Group language, accessibility, privacy, appearance, notifications and homepage layout; use plain explanations and reset options. Test persistence, cross-tab changes and upgrades from old local settings.
- Validate each palette and surface style against actual foreground/background combinations, including imagery, focus indicators and state changes. Accessibility claims require testing, not just intended color tokens.
- Check browser text-to-speech availability and voice-language match; communicate limitations and provide stop/pause controls. Don't claim all pages are fully translated or accessible without evidence.
- Evaluate whether badges and decorative customization help residents complete tasks; avoid rewarding activity that could feel inappropriate during crises. Hide or remove features that distract in usability testing.

### Offline, PWA, desktop and print

- Define exactly which pages, resources and assets work offline; show when cached content was last fetched and warn that service hours and emergency information may have changed. Distinguish offline status from a failed individual provider. Test first visit offline, reconnect, updates, cache eviction, and privacy choice changes.
- Audit service-worker caching for sensitive URLs, search queries, personalized data, retention and third-party tile terms. Provide a clear way to remove local data and explain what it does and does not delete.
- For PWA installation, explain benefits and limitations before prompting; do not require installation for core tasks.
- For Electron, decide whether demand warrants its support and distribution burden. If retained, test actual signed installers and upgrades on supported Windows versions, update failures, uninstall and data retention, deep links, accessibility, offline behavior, and window startup. The documented staging check is not an installer test. Document release ownership and signing-key handling.
- Produce a simple printable resource list and emergency information with source and verification dates; ensure QR codes are supplemental, not the only path. Check legibility on monochrome printers and remove navigation/decorative backgrounds.

## 5. Inclusive design and language quality

- Conduct paid, moderated studies with Dorchester residents across age, device, digital literacy, disability and language; recruit through trusted local partners. Include people using screen readers, keyboard-only input, magnification, voice control and low-bandwidth mobile connections. Obtain informed consent and avoid collecting unnecessary sensitive stories.
- Commission native-speaker and community review for each supported language, prioritizing safety-critical navigation, crisis guidance, corrections, housing and food. Maintain a glossary for program names, plain-language style, reviewer, version and review date; distinguish unreviewed machine drafts from reviewed text.
- Test full journeys rather than dictionary key parity alone: translated dataset fields, live feeds, forms, dates, currency, numbers, pluralization, fallback labels, speech voices and external destinations. Verify Arabic RTL, mixed-direction phone numbers and addresses, and language-specific document metadata.
- Adopt WCAG 2.2 AA as a target and perform a documented independent/manual assessment before claiming conformance. Cover semantic structure, focus order and restoration, dialogs, maps, drag/reorder alternatives, error messages, status announcements, reflow, contrast and motion. Run automated scans as a partial gate, not a substitute for manual testing.
- Publish an accessible feedback route and a policy for acknowledging, prioritizing and resolving reports. Make contact details usable without requiring a particular platform.

## 6. Privacy, safety and security operations

- Map actual data flows end to end: browser storage, service worker, server logs, host/CDN, analytics, map tiles, directions, weather fallback, feeds, translation, and optional desktop updater. Record purpose, categories, processors, retention, access, transfers and deletion pathways; verify deployed behavior rather than assuming code tells the whole story.
- Test before consent, decline, allow, withdrawal and cross-tab changes. Confirm no optional analytics loads before opt-in; verify behavior after a script was already loaded and document limits accurately. Review privacy and terms with the operator and qualified counsel.
- Keep sensitive form submissions out of public issues and logs. Establish incident response, private vulnerability reporting, contact monitoring, access control, dependency updates and key rotation. No credentials in client bundles, repository, logs or screenshots.
- Review custom RSS fetching as a server-side request boundary: validate destinations and redirects, protect private/internal addresses across DNS resolution and connection, restrict protocols, cap time, response size and parsing work, and test adversarial cases. Evaluate current controls before changing them.
- Review route-level authorization, rate limiting, input validation and error handling, including `/api/cron/refresh`; consider serverless limitations and avoid claiming in-memory limits are global. Limit public endpoint data and requests to what is necessary.
- Establish threat model and periodic dependency/security reviews; verify headers, CSP and third-party dependencies in real deployment. Do not equate a passing automated scan with security assurance.

## 7. Engineering architecture and repository

### Boundaries and maintainability

- Document a component/data flow: source → adapter → validation → cache/snapshot → API → presentation, including provenance and failure states. Separate third-party parsing from domain models and UI.
- Extract repeatable resource, freshness, loading/error and source-display patterns into shared, tested domain utilities and components; avoid prematurely generalizing unrelated services.
- The homepage is a large client component with several responsibilities. Consider splitting data fetching, independent panels, and presentation incrementally while retaining layout and localization tests. Measure bundle cost first; avoid a rewrite for its own sake.
- Standardize an explicit API envelope where appropriate: data, source, source timestamp, fetched timestamp, freshness/status, warnings and error. Version or migrate changes carefully; avoid breaking existing consumers. Publish contracts and null/unknown semantics for `/api/resources`, `/api/weather`, `/api/mbta` and other public endpoints.
- Inventory overlapping data-fetching/state dependencies (`@tanstack/react-query`, SWR, Zustand and bespoke hooks) and adopt conventions per use case before removing anything. Document ownership of polling, cancellation, caching and stale data.
- Validate external data at boundaries with schemas; use typed discriminated unions for live, cached, snapshot, unavailable and partial states. Add fixtures for unexpected provider formats and date/time changes.
- Review server/client boundaries, dynamic imports for map/chart-heavy code, image sizes, font subsets and third-party scripts using actual production bundle and field measurements. Set budgets only after measuring a baseline.

### Testing and delivery

- The repo already has extensive Vitest and Playwright coverage and CI workflows. Map tests to critical resident journeys, then fill gaps rather than adding tests for their own sake.
- Add/strengthen end-to-end scenarios for food today, housing guidance, non-English search, keyboard-only map alternatives, correction reporting, offline-to-online transitions, consent withdrawal, live-feed failure and stale records. Mock providers deterministically for routine CI; run separate limited integration checks against real providers with respectful rate limits.
- Run accessibility automation on representative routes, themes and languages; supplement with manual assistive-technology tests. Check responsive layout, print, high zoom, RTL and reduced motion. Run a small cross-browser/device matrix in addition to Chromium where feasible.
- Add contract and regression tests for resource schema invariants, source provenance, hours/timezone and daylight-saving transitions, holiday uncertainty, numeric calculator boundaries, language fallback, and unknown versus false values.
- Review CI branch protections, required checks, dependency updates and permissions. Pin actions to reviewed immutable revisions where operationally appropriate. Ensure secrets are scoped to trusted contexts. Preserve logs/artifacts needed for debugging without sensitive content.
- Define deployment rollback and smoke checks for critical routes, health, source failures and privacy behavior. Exercise restores and rollback, not just backups and builds. Separate technical uptime from content correctness.
- For performance, capture LCP, INP, CLS, route payload, API latency and failure rates across realistic low-end devices and networks. Respect opt-in for field measurement. Establish budgets after baseline and validate that optimizations do not reduce access or correctness.

### Repository usability

- Reduce README cognitive load: keep mission, current status, screenshots with meaningful alternatives, quick start, essential commands, architecture summary and links; move detailed release notes, operational policies and long data inventories into maintained docs. Preserve important historical context in a changelog rather than deleting it.
- Add or clarify `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, ownership/maintainer responsibilities, issue templates for corrections and accessibility, and a private security-reporting pathway. Make clear which submissions must not contain personal information. Only add a code of conduct after selecting an accountable enforcement process.
- Add architecture decision records for major choices (static resource data, source snapshots, offline cache, consent, translation and desktop support). Document local setup, required versus optional environment variables, supported Node versions, test data and how to safely reproduce degraded states.
- Introduce a content contribution guide with source standards, review evidence, unknown-field semantics, translation workflow, schema checks and retirement policy. Give contributors a short, safe path for small corrections.
- Periodically review dependencies, licenses, image credits, unused assets and generated outputs. Keep lockfile and release versions consistent, and avoid committing secrets or build artifacts.

## 8. Discovery, partnerships and sustainability

- Search visibility: verify route titles, descriptions, canonical URLs, sitemap, robots, social previews and structured data against the deployed site. Prefer clear, accurate titles and translated landing pages where content is actually available. Avoid marking unverified hours or services as structured facts.
- Offline discovery: partner with libraries, schools, clinics, food providers and housing advocates on print materials and referrals. Confirm permission, attribution and a process for keeping materials current; offer a short URL alongside QR codes.
- Build a provider relationship program: identify a named contact, request verification rather than endorsements, track consent to publish contact details, and set a reminder cadence. Do not claim official affiliation without permission.
- Create a lightweight operating budget for domain/hosting, accessibility and language review, provider outreach, security and incident response, and content maintenance. Set realistic service levels only after staffing is secured.
- Evaluate sustainability quarterly: active owner, critical backlog, costs, resident task success and actual use. If capacity drops, intentionally narrow scope or archive high-risk sections rather than silently allowing them to age.

## 9. Suggested execution roadmap

Timing is illustrative and depends on staffing and review access; do not use it to bypass safety reviews.

| Phase | Work | Exit criteria |
|---|---|---|
| 0: establish ownership | Confirm audience, operator, contact, risk owners and privacy/legal review; inventory critical resources and existing issues | Named owners and escalation; prioritized backlog; no unsupported launch claims |
| 1: trustworthy core | Verify highest-risk listings and emergency guidance; improve unknown/stale states and correction intake | Reviewed evidence for priority records; correction path tested; open exceptions visible and owned |
| 2: essential journeys | Test and simplify homepage/search/resource details; improve food and housing paths; include list alternatives to map | Representative participants can complete agreed tasks; barriers and failures triaged |
| 3: inclusion and resilience | Human-review priority translations, manual accessibility audit, offline/failure/consent tests | Measured baseline and documented remediation; clear fallback and language labels |
| 4: engineering hardening | Contracts, fixtures, performance baselines, CI gaps, release/restore playbooks | Critical paths covered; rollback exercised; budgets and ownership documented |
| 5: expansion decisions | Assess news, profiles, customization and desktop against demand and maintenance cost | Evidence-backed keep/simplify/retire decisions; ongoing funding and review capacity |

### First ten actionable tickets

1. **Owner/contact:** establish a monitored private correction and accessibility contact; publish expectations and no-sensitive-details guidance. Acceptance: a test message is received and assigned; fallback exists.
2. **Critical content register:** inventory emergency, food, shelter and legal/housing crisis items with owners, sources, dates and uncertainty. Acceptance: every critical item has a review decision and follow-up date.
3. **Resident task baseline:** observe at least a small diverse group completing three core tasks; record anonymized barriers and consent. Acceptance: findings and prioritized issues documented, with no invented outcome metrics.
4. **Homepage hierarchy experiment:** prototype a task-first layout and compare it with the current configurable dashboard. Acceptance: participants can find core actions and emergency information; preserve accessible customization if retained.
5. **Resource detail standard:** specify common fields, unknown states and dates for directory, food and map. Acceptance: design and schema reviewed against real incomplete records and non-destination services.
6. **Corrections workflow:** provide a non-GitHub path and triage protocol. Acceptance: a test correction is received, reviewed and resolved without exposing sensitive details publicly.
7. **Freshness display:** define source date vs retrieval vs human verification; show stale and failure states separately. Acceptance: fixtures cover live, cached, snapshot, stale and unavailable data.
8. **Accessibility baseline:** test core routes with keyboard, screen reader, zoom, reflow and an automated scanner. Acceptance: findings include severity, reproduction, owner and retest plan; no unsupported certification claim.
9. **Language review:** prioritize critical strings in each supported language with qualified community reviewers. Acceptance: glossary and reviewed/unreviewed status recorded; fallback language clearly labeled.
10. **Release readiness:** execute current launch checklist, production privacy checks and deployment rollback drill. Acceptance: evidence and unresolved risks documented by the operator; desktop installer tested if distributed.

## 10. What to avoid

- Do not add more sources, AI-generated advice, personalization, resident accounts or notifications until ownership, safety, privacy and content maintenance are in place.
- Do not equate visual polish, more languages, automated translation, passing tests, an HTTP 200 response, or traffic growth with resident outcomes.
- Do not represent estimated transit, stale hours, a project approval, an income calculator, or an AI-assisted translation as an official or guaranteed determination.
- Do not collect personal circumstances merely to measure impact. If future services require sensitive submissions, first design consent, retention, access control, support and legal review.
- Do not redesign or remove existing features solely based on this document: validate assumptions with residents, providers, maintainers and production evidence.
