# Savings Challenge Tracker

Generate a savings challenge (52-week, reverse, or random to a target) and tick it off.

**Live demo: [essa-shakeel.github.io/savings-challenge-tracker/](https://essa-shakeel.github.io/savings-challenge-tracker/)**

[![Savings Challenge Tracker screenshot](assets/preview.png)](https://essa-shakeel.github.io/savings-challenge-tracker/)

[![tests](https://github.com/Essa-Shakeel/savings-challenge-tracker/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/savings-challenge-tracker/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #12 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Budgeting & Cash Flow.

## Features

- 52-week ladder: week n saves n times your base amount, for a total of 1,378 at a $1 base
- Reverse ladder that starts high and ends at the base amount
- Random plan that splits any target into $5 steps and adds up to it exactly
- Same seed gives the same random plan, so a plan can be shared or repeated
- Tick each week as you save it, with a progress bar and a chart of weekly amounts
- Saves your ticks and settings in your browser

## How it works

A ladder is `n x base` for week `n`, so 52 weeks add up to `base x 52 x 53 / 2`. Random mode splits the target into `$5` steps with a seeded generator, using the largest remainder method, then adds any cents to the last week so the total is exact.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/savings-challenge-tracker.git
cd savings-challenge-tracker
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
