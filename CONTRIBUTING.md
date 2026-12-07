# Contributing to Vokora

Vokora is a small self-hosted vocabulary app in active development. Bug reports, documentation fixes, real-device tests and focused code contributions are welcome. German and English are both fine.

## Report a problem

Search existing [issues](https://github.com/Kingdaniel4747/Vokora/issues), then include the app version (Settings), browser/device, expected result and the exact steps to reproduce it. Use invented cards. Do not upload passwords, private learning content, database files or backups.

## Suggest a feature

Describe the learning problem and an example before proposing a solution. Discuss substantial changes before writing a large pull request. The [public roadmap](https://kingdaniel4747.github.io/Vokora/guide/roadmap/) separates shipped features, validation gaps and future ideas. Native apps have no committed date.

## Work on the app

Read [AGENTS.md](AGENTS.md) and its project references first. Use Node.js 24+ and npm. Keep changes small, extend existing components and preserve the documented learning rules and design. Tests must use an isolated temporary database. Never reset a real data directory.

~~~sh
npm ci
npm run dev
npm test
npm run build
npm run check
~~~

Test the affected behaviour, including mobile keyboard/focus when changing the interface. New product decisions belong in the responsible reference, with outdated wording replaced. No private cards, credentials or backups belong in Git or Docker images.

## Work on the public website and guides

The public content source is [website/content.mjs](website/content.mjs). Both language versions, HTML, Markdown guides and READMEs are generated from it by [website/build-site.mjs](website/build-site.mjs). Edit the source and build again; do not edit generated guides independently. Keep features factual and distinguish plans from available software.

~~~sh
npm run build:site
npm run check:site
npm run check
~~~

Commit the generated README files, docs and version badges alongside source edits. Check desktop and small-phone layouts. Screenshots must use an isolated demo account and invented content. The existing V logo and locally bundled fonts are reused.

GitHub Pages publishes only site-dist. It never contains private application data. See [website operations](.agents/skills/vokora/references/website.md).

## Pull requests and license

Explain the user-visible change, why it is needed and what you checked. Include relevant screenshots for interface changes. Contributions are distributed under the repository's [MIT license](LICENSE); preserve third-party notices.
