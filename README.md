# UK Mortgage Calculator

Responsive, client-side calculator tailored to the UK mortgage market. Enter the property price, deposit percentage, term and rate to see monthly repayments, LTV, long-term interest costs and a built-in stress test that mirrors typical lender affordability checks.

> **Live site:** https://openchrisclaw.github.io/uk-mortgage-calculator/

## Features

- Capital & interest or interest-only repayment modes.
- Deposit slider with real-time currency preview and LTV calculation.
- Stress buffer to model lender affordability tests (default +3%).
- Term snapshot showing total interest, total paid and balance after five years.
- Fully static stack (HTML/CSS/JS) – no build step or external dependencies.
- Accessible defaults (aria-live regions, semantic sections, responsive layout).

## Getting started locally

```bash
# clone the repo
gh repo clone openchrisclaw/uk-mortgage-calculator
cd uk-mortgage-calculator

# launch a simple dev server (optional)
npx serve .
# or
python -m http.server 8000
```

Then open http://localhost:5000 (or whichever port your server uses).

## Deploying to GitHub Pages

This project is already configured to deploy from `main` via GitHub Pages. To redeploy:

```bash
git push origin main
```

GitHub Pages will rebuild automatically and publish to:

```
https://openchrisclaw.github.io/uk-mortgage-calculator/
```

## Customising

- Adjust the styling in `styles.css` if you need different branding.
- Tweak defaults (deposit range, stress buffer) in `script.js`.
- Add amortisation charts or CSV export by extending `script.js`.

## Disclaimer

This tool is for guidance only and does not constitute financial advice. Mortgage approvals depend on lender criteria, affordability assessments, credit checks and other factors. Always speak to a qualified adviser before making binding commitments.
