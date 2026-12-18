#!/usr/bin/env python3
"""Pack the split Six Rings ISO source (index.html + css/ + js/) into one single-file offline HTML.

Usage:
    python tools/pack.py [output.html]

    output.html   where to write the packed file (default: six_rings_iso_v23.html next to index.html)

How it works
------------
index.html loads the game with plain tags:
    <link rel="stylesheet" href="css/tailwind.css" />   (local CSS files)
    <script src="js/game-config.js"></script>           (local JS files; V23 splits the game into js/game-*.js)
The packer reads index.html and, for each local stylesheet or script tag, puts the file text inline
between <style>...</style> or <script>...</script>. Any external links stay as they are (V21 vendors its fonts in css/fonts.css, so there are none).
The packed file is written with CRLF line endings, the same as the V6..V18 single files.
Packing the V18 split gives a file that is byte-identical to six_rings_iso_v18.html.
"""
import hashlib
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, 'index.html')
DEFAULT_OUT = os.path.join(ROOT, 'six_rings_iso_v23.html')

LINK_RE = re.compile(r'<link\b[^>]*>')
SCRIPT_RE = re.compile(r'<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*</script>')


def read_text(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n').replace('\r', '\n')


def is_local(url):
    return not re.match(r'^(?:[a-z]+:)?//', url, re.I)


def pack():
    html = read_text(INDEX)
    inlined = []

    def inline_css(m):
        tag = m.group(0)
        if not re.search(r'\brel="stylesheet"', tag):
            return tag
        hm = re.search(r'\bhref="([^"]+)"', tag)
        if not hm or not is_local(hm.group(1)):
            return tag
        rel = hm.group(1)
        text = read_text(os.path.join(ROOT, rel))
        if '</style' in text.lower():
            raise SystemExit('ERROR: %s contains </style> and cannot be inlined' % rel)
        inlined.append(rel)
        return '<style>' + text + '</style>'

    def inline_js(m):
        rel = m.group(1)
        if not is_local(rel):
            return m.group(0)
        text = read_text(os.path.join(ROOT, rel))
        if '</script' in text.lower():
            raise SystemExit('ERROR: %s contains </script> and cannot be inlined' % rel)
        inlined.append(rel)
        return '<script>' + text + '</script>'

    out = LINK_RE.sub(inline_css, html)
    out = SCRIPT_RE.sub(inline_js, out)
    if '\r' in out:
        raise SystemExit('ERROR: unexpected CR in packed text')
    return out.replace('\n', '\r\n'), inlined


def main():
    out_path = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUT
    packed, inlined = pack()
    with open(out_path, 'w', encoding='utf-8', newline='') as f:
        f.write(packed)
    data = packed.encode('utf-8')
    print('packed %d files: %s' % (len(inlined), ', '.join(inlined)))
    print('wrote %s (%d bytes, md5 %s)' % (out_path, len(data), hashlib.md5(data).hexdigest()))


if __name__ == '__main__':
    main()
