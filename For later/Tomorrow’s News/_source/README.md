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
