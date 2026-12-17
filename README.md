# iso-soccer
Six Rings ISO — 8v8 street soccer (V18). Play it at https://aryansharoragt-crypto.github.io/iso-soccer/ or offline by opening `index.html` from disk.

## Layout (working source)
- `index.html` — page markup. Loads the files below with plain tags, so it also works from disk with a double-click.
- `css/tailwind.css` — compiled Tailwind utility classes.
- `css/game.css` — game styles (HUD, menus, subs panel).
- `js/game.js` — game logic: match, physics, rules, stamina, subs, HUD, 2D arena drawing.
- `js/model-data.js` — embedded base 3D player model (base64 GLB).
- `js/three-bundle.js` — three.js + GLTFLoader, MeshoptDecoder, SkeletonUtils.
- `js/iso3d.js` — isometric 3D renderer: players, bench, stadium, camera, quality.
- `tools/pack.py` — packs the split files into one single-file offline HTML.

## Single-file build
    python tools/pack.py                    # writes six_rings_iso_v19.html
    python tools/pack.py some/other.html    # or any other output path

The packer inlines every local `<link rel="stylesheet">` and `<script src>` of `index.html` and writes CRLF line endings. Packing the V18 split gives a file that is byte-identical to `six_rings_iso_v18.html`.

## Version files
`six_rings_iso_v6.html` ... `six_rings_iso_v18.html` are the older single-file releases. They are kept as they were.
