# Fractal Media Infrastructure Pages Site

## License

This repository is released under the [GNU Affero General Public License v3.0](LICENSE).

This repository is the static GitHub Pages front door for Fractal Media Infrastructure.

It is designed to present the organization as the umbrella public-interest entity behind:

- `instance001` as the open R&D lab and GitHub ecosystem
- `Let's Rethink AI` as the media and public education branch, with YouTube and TikTok public surfaces

## Purpose

This site exists to provide a clear public-facing organizational surface for:

- app store listings and support links
- grant or fellowship reviewers
- collaborators and institutions
- general public orientation

## Structure

- `index.html` - homepage / organizational front door
- `about.html` - mission and operating stance
- `branches.html` - explanation of FMI, instance001, and Let's Rethink AI
- `projects.html` - selected active project lanes
- `public-record.html` - external public records, indexes, ORCID/PhilPapers profiles, source links, and release surfaces
- `ai-fair-go.html` - Australian AI Fair-Go policy companion page
- `independent-convergence.html` - selective evidence page for parallel public development
- `stewardship.html` - funding, independence, and stewardship stance
- `contact.html` - public contact and support information
- `app-support.html` - app store oriented support and contact page
- `obtainium.html` - direct APK and Obtainium install guide
- `chatty-edu-windows.html` - Chatty-EDU Windows portable install guide
- `chatty-art-windows.html` - Chatty-Art Windows portable install guide
- `assets/` - site images and brand assets
- `data/public-record.json` - source data for the generated public record page
- `scripts/generate-public-record.mjs` - generates `public-record.html` from the public record manifest
- `scripts/generate-repo-atlas.mjs` - updates the dated Repo Atlas snapshot from the live public index
- `styles.css` - shared visual system
- `GLOSSARY.md` - local glossary excerpt for this repo's public-site terms

## Publishing

This repo is intended to be published as the account Pages site:

- repository name: `instance001.github.io`
- source: branch root

An empty `.nojekyll` file is included so GitHub Pages serves the static files directly.

## Generated Surfaces

The public record page is generated from `data/public-record.json`.
The Repo Atlas refreshes daily from `Whatisthisgithub`; it can also be refreshed locally with `node scripts/generate-repo-atlas.mjs` when that repository is available next to this one.

To update public record entries:

1. Edit `data/public-record.json`.
2. Run `node scripts/generate-public-record.mjs --check-links`.

## Publisher destination inventory

The canonical destination inventory is `data/site-destinations.json`. It supplies the embedded JSON, `llm-semantic-site-map.txt`, `llms.txt`, the rendered `semantic-site-map.html` directory, discovery links and the XML sitemap. Existing XML sitemap metadata is retained for unchanged URLs; new URLs get no invented modification date. Edit the inventory when pages are added, removed or renamed, then run `node scripts/generate-site-destinations.mjs` and `node scripts/generate-site-destinations.mjs --check`. The Public Record generator automatically refreshes these representations when writing the normal site page. The check verifies that content pages, generated representations, discovery links and footer links match the inventory. The generated directory is a representation, not an inventory entry; the Google site-verification file is excluded because its response must remain exact. Verify public URLs and redirects before publishing; the local check does not access the network.
