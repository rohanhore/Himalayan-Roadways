# Building Himalayan Roadways

Use Node.js 24 and Python 3. Run the commands in this folder.

```sh
npm ci
npm run build
python3 verify.py
npm test
```

The web build writes `../index.html`. Run `python3 preview.py` to play locally with the music and photos.

For a single HTML file with the tracks and photos embedded, run `npm run offline` and `python3 verify.py --offline`. Optional RJ recordings remain separate.

## Editing the race

- `grand-prix.mjs` sets the grid, rival tactics and results.
- `race-handling.mjs` handles grip and contact for all six coaches.
- `gp-ui.mjs` and `mirror.mjs` draw the race controls and live rear view.

Edit `page.html.in` and the CSS files for layout changes. Rebuild after editing the source.
