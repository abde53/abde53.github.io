# abde53.github.io

Static sites for the Android apps, served by GitHub Pages at https://abde53.github.io/.

| Folder | Source (build it there, then deploy) |
| --- | --- |
| `launcher/` | `launcher/ios 17/website`: `npm run deploy` |
| `ff-bundles/` | `FF bundles/website`: `node build.mjs`, deploy `public` |
| `ff-headshot-booster/` | `FF Headshot Game Booster/website`: `node build.mjs`, deploy `public` |
| `cute-sticker-anime/` | `Cute Sticker Anime gif/website`: `python generate.py`, copy pages to `dist`, deploy `dist` |
| `pikascanner/` | `tcg card scanner/code source/website`: `npm run build`, deploy `dist` |
| `keyboard-theme/` | `keyboard theme/vibe cute keyboard theme/website`: `npm run build`, deploy `dist` |

Deploy: `node <path-to-this-repo>/deploy.mjs <folder> <built-site-dir>`. It replaces the folder, prefixes
root-absolute links (`/x` becomes `/<folder>/x`), drops Netlify-only files, refuses secret-looking files,
then commits and pushes. Don't edit the site folders by hand.

`app-ads.txt` at the root covers every app (one AdMob publisher). It must stay at the root; add a line
if an app uses another publisher. GitHub Pages can't set custom headers or redirects, and only the root
404 page is used.
