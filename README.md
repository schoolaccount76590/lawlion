# Lawlion

A law-themed rare-answer trivia game about the U.S. Constitution, federal statutes, and administrative law. Built as a lightweight static site for GitHub Pages—no build step or account required.

## Play locally

Open `index.html` in a browser, or serve the project with any static web server. The game contains seven randomized questions per round, exact-match answer aliases, six scoring tiers, a gavel-depth animation, answer explanations, and links to primary legal sources. Your personal best is stored in your browser.

## Tiers

| Tier | Points |
| --- | ---: |
| Docket Rookie | 10 |
| Brief Builder | 25 |
| Courtroom Counsel | 45 |
| Circuit Scholar | 65 |
| High Court Sage | 85 |
| One in a Lawlion | 100 |

The point values are editorial demo weights—not measured player-response frequencies. This first version uses a curated answer sheet and official reference links; it does not claim live crowd-sourced rarity or provide legal advice. Live rarity would require a reviewed answer-matching service and a player-response dataset.

## Publish with GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Push to `main`; `.github/workflows/pages.yml` builds and deploys the site. The deployment URL appears in the workflow run and the Pages settings.

The workflow can also be started manually from **Actions → Deploy Lawlion to GitHub Pages → Run workflow**.

## Sources

- [Constitution Annotated (Congress.gov)](https://constitution.congress.gov/)
- [United States Code (House of Representatives)](https://uscode.house.gov/)
- [Electronic Code of Federal Regulations](https://www.ecfr.gov/)
- [Federal Register](https://www.federalregister.gov/)

Lawlion is an educational game, not legal advice. Check the cited sources for current law and consult a qualified attorney about a specific legal issue.
