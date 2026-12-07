# Alder Bath Studio

A considered service website with an original architectural illustration and a real local enquiry workflow.

**An independent portfolio project owned by Akshat Jagdev.** Alder is a fictional bathroom-renovation studio. This project demonstrates responsive service presentation and reliable local form handling. Created with AI-assisted development; the checked behavior and limitations are documented below.

![Alder Bath Studio desktop screenshot](screenshots/desktop.png)

## Try it locally

Requires **Node.js 24 or newer**. No package installation, API key or account is needed.

```sh
git clone https://github.com/Akshat-Jagdev/alder-bath-studio.git
cd alder-bath-studio
npm start
```

Open **http://127.0.0.1:4173**. Stop with Ctrl+C. Set `PORT=4180 npm start` to choose a different port (PowerShell: `$env:PORT=4180; npm start`). The preview binds to loopback, not a public network interface.

## A quick walkthrough

Choose a service, enter synthetic details and save an enquiry. Try a missing email first to see validation. A successful result says exactly what happened: a JSONL record was saved locally; no email was sent.

## What this demonstrates

- HTML, CSS and vanilla JavaScript
- Node standard-library HTTP endpoint
- Server validation, origin checks and serialized local persistence

## Screenshots

Desktop, mobile (390px), and interaction images are captured from the running application using an isolated Chrome profile and synthetic data.

| Mobile | Working interaction |
|---|---|
| <img src="screenshots/mobile.png" width="220" alt="Alder Bath Studio mobile layout"> | <img src="screenshots/interaction.png" width="660" alt="Alder Bath Studio working interaction"> |

[Full-page desktop screenshot](screenshots/full-page.png)

## Verification and reproduction

```sh
npm test
npm run screenshots
```

The screenshot command starts its own local server and isolated Chrome/Chromium process, runs workflow assertions, captures PNGs and cleans up. Chrome must already be installed. It checks common macOS/Linux paths; set `CHROME_PATH` to another browser binary if needed. Node's native WebSocket client is used; no browser automation dependency is installed.

- 6 Node tests cover meaningful server/state behavior. Actual browser results: [qa/browser-report.json](qa/browser-report.json).
- Layout checks cover 1440px, 768px and 390px. Browser exceptions and missing images fail the run.
- [qa/design-report.json](qa/design-report.json) records measured main text/button contrast pairs. This is a limited check, not a full accessibility audit.
- [PLAN.md](PLAN.md) and [DESIGN.md](DESIGN.md) explain scope and visual choices.

## State and limitations

Enquiries are written to `.data/enquiries.jsonl` outside the served `public/` directory. This runtime directory is ignored by Git. Use synthetic details only. Stop the app and delete `.data/` to reset. The endpoint accepts at most 8 KiB per request, 20 requests per minute per local process and 100 saved demo enquiries; field sizes and service options are validated. There is no email integration, administrator viewer, authentication or production deployment. A lost response is not treated as proof that nothing was saved. File append acknowledgement is not a guarantee against machine/power loss; this is a local demonstration.

No real client engagement, endorsement, conversion gain, production security certification or revenue result is claimed. Tested in the recorded local Chrome environment; other browsers/platforms are not claimed verified.

## Ownership and license

Copyright © 2026 **Akshat Jagdev**. Original source and artwork: [MIT License](LICENSE). No client logos, private application correspondence, purchased assets or personal customer data are included.
