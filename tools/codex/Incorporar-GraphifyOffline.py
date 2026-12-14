"""Embed Graphify's pinned viewer into the local maps after verifying its SHA-384."""

import base64
import hashlib
import re
from pathlib import Path


maps = Path(__file__).resolve().parents[2] / "Library" / "MapaCodigo"
library = (maps / "vis-network-9.1.6.min.js").read_bytes()
digest = base64.b64encode(hashlib.sha384(library).digest()).decode("ascii")
viewer = re.compile(
    r'<script src="https://unpkg\.com/vis-network@9\.1\.6/standalone/umd/vis-network\.min\.js"'
    r'\s+integrity="sha384-([^"]+)"\s+crossorigin="anonymous"></script>'
)
script = library.decode("utf-8").replace("</script", r"<\/script")

for name in ("Web", "Unity"):
    html = maps / name / "graphify-out" / "graph.html"
    source = html.read_text(encoding="utf-8")
    tag = viewer.search(source)
    if tag is None:
        if "<script data-graphify-local-asset>" in source:
            continue
        raise ValueError(f"{name}: versão do visualizador inesperada")
    if tag[1] != digest:
        raise ValueError("O SHA-384 do arquivo diverge do HTML gerado pelo Graphify.")

    embedded = f"<script data-graphify-local-asset>\n{script}\n</script>"
    html.write_text(source[:tag.start()] + embedded + source[tag.end():], encoding="utf-8")
    print(f"{name}: {html.stat().st_size} bytes")
