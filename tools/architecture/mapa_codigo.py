"""Gera docs/architecture/mapa-codigo.html com a biblioteca padrão do Python."""
import json
import os
import re
from collections import defaultdict
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "prototipo"
OUTPUT = ROOT / "docs/architecture/mapa-codigo.html"
TEMPLATE = Path(__file__).with_name("mapa_codigo.template.html")


def source(path):
    return path.read_text(encoding="utf-8-sig")


def relative(path):
    return path.relative_to(ROOT).as_posix()


def build():
    nodes = {}
    edges = set()

    def node(path, group, symbols=()):
        key = relative(path)
        nodes[key] = {"group": group, "symbols": list(symbols)}
        return key

    def link(a, b, kind, line):
        if a != b:
            edges.add((a, b, kind, line))

    page = PROTO / "index.html"
    boot = node(page, "Protótipo")
    exports = defaultdict(set)
    files = {}
    for number, line in enumerate(source(page).splitlines(), 1):
        for name in re.findall(r'<script\b[^>]*\bsrc="([^"]+\.js)"', line):
            file = (PROTO / name).resolve()
            files[file] = source(file).splitlines()
            link(boot, relative(file), "carrega script", number)
    for file in sorted((PROTO / "testes").glob("*.cjs")):
        files[file] = source(file).splitlines()
    for file, lines in files.items():
        symbols = []
        for number, line in enumerate(lines, 1):
            for name in re.findall(r'\bfunction\s+([\w$]+)\s*\(', line):
                symbols.append([name, number])
            for name in re.findall(r'\b(?:globalThis|window)\.(\w+)\s*=(?!=|>)', line):
                if file.parent == PROTO:
                    exports[name].add(relative(file))
        node(file, "Testes do protótipo" if file.suffix == ".cjs" else "Protótipo", symbols)
    for file, lines in files.items():
        for number, line in enumerate(lines, 1):
            for name in re.findall(r"""\brequire\(\s*['"](\.[^'"]+)['"]\s*\)""", line):
                target = (file.parent / name).resolve()
                if relative(target) in nodes:
                    link(relative(file), relative(target), "require", number)
            for name in re.findall(r'\b(?:globalThis|window)\.(\w+)', line):
                for dest in exports.get(name, ()):
                    link(relative(file), dest, "global explícito · " + name, number)

    game = ROOT / "Assets/_Game"
    assemblies = {}
    asm_by_dir = {}
    for file in sorted(game.rglob("*.asmdef")):
        spec = json.loads(source(file))
        key = node(file, "Unity")
        assemblies[spec["name"]] = key
        asm_by_dir[file.parent] = key
    for file_dir, key in asm_by_dir.items():
        for ref in json.loads(source(ROOT / key))["references"]:
            if ref in assemblies:
                link(key, assemblies[ref], "referência de assembly", 0)
    declarations = defaultdict(set)
    event_uses = []
    bus = re.compile(r'\bGameEventBus\s*\.\s*(?:(Publish)\s*\(\s*new\s+|(Subscribe|Unsubscribe)\s*<\s*)([\w.]+Event)\b')
    bus_labels = {"Publish": "publica", "Subscribe": "assina", "Unsubscribe": "cancela assinatura"}
    for folder in ("Scripts", "Tests"):
        for file in sorted((game / folder).rglob("*.cs")):
            types = []
            for number, line in enumerate(source(file).splitlines(), 1):
                if line.lstrip().startswith(("//", "*")):
                    continue
                for name in re.findall(r'^\s*(?:(?:public|private|internal|protected|static|partial|sealed|abstract|readonly|ref)\s+)*(?:class|interface|enum|struct|record)\s+(\w+)', line):
                    types.append([name, number])
                    if name.endswith("Event"):
                        declarations[name].add(relative(file))
                for publish, subscription, event_type in bus.findall(line):
                    name = event_type.split(".")[-1]
                    event_uses.append((relative(file), name, bus_labels[publish or subscription], number))
            key = node(file, "Unity", types)
            owner = next((asm_by_dir[d] for d in file.parents if d in asm_by_dir), None)
            if owner:
                link(key, owner, "compilado no assembly", 0)
    for key, name, verb, number in event_uses:
        owners = declarations.get(name, ())
        if len(owners) == 1:
            link(key, next(iter(owners)), verb + " · " + name, number)
    trail = []
    for name, fragment, title in (
        ("aventura.js", "function hit(", "Resolver o golpe"),
        ("aventura.js", "deliverLoot(s,e,lootRoll", "Conceder o saque do abate"),
        ("aventura.js", "const excess=reserveOverflow(s)", "Guardar o excedente"),
        ("mochila.js", "s.deliveries??=", "Reservar os itens"),
        ("mochila.js", "if(--s.deliveries", "Retirar uma unidade"),
        ("testes/estado.test.cjs", "abate com mochila cheia mantém XP", "Testar XP e retirada após recarga"),
    ):
        file = PROTO / name
        match = next((n for n, line in enumerate(files[file], 1) if fragment in line), None)
        if match:
            trail.append([relative(file), match, title])
    return {"nodes": nodes, "edges": sorted(edges), "trail": trail}


if __name__ == "__main__":
    graph = build()
    graph["root"] = Path(os.path.relpath(ROOT, OUTPUT.parent)).as_posix() + "/"
    data = json.dumps(graph, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    OUTPUT.write_text(source(TEMPLATE).replace("/*MAP_DATA*/null", data), encoding="utf-8")
    print(f"{len(graph['nodes'])} arquivos, {len(graph['edges'])} referências, {len(graph['trail'])} passos de saque")
