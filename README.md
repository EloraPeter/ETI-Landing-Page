# ETI Landing Page

A front-end landing site for Elora Tech Institute, with a small Node.js email service alongside the static site files.

## Requirements

- Node.js and npm for the email service
- A configured mail account for sending messages

## Run locally

Open `public/index.html` in a browser for the static page. To run the email service, install the repository dependencies with `npm install`, configure the required mail settings as environment variables, then start the API entry point under `api/`. Do not commit credentials.

## Project layout

- `public/` — static website files and assets
- `api/` — server-side email endpoint
- `eti-backend/` — related backend source included in this repository
- `project-structure.txt` — additional layout notes
- `package.json` — email-service dependency metadata

The package manifest does not define start or development scripts, so use the entry point documented in `api/` and confirm the deployment command for the target host before publishing.