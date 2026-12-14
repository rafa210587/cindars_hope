"""Monta o APK offline usando um JDK e o Android SDK, sem dependências Python."""
import argparse
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile


def executar(*args):
    subprocess.run([str(arg) for arg in args], check=True)


def montar(tools, plataforma, destino):
    fonte = Path(__file__).resolve().parent
    prototipo = fonte.parent.parent
    chave = Path.home() / ".android" / "cindar-prototipo-debug.jks"
    chave.parent.mkdir(exist_ok=True)
    if not chave.exists():
        executar("keytool", "-genkeypair", "-alias", "prototipo", "-keystore", chave,
                 "-storepass", "android", "-keypass", "android", "-keyalg", "RSA",
                 "-keysize", "2048", "-dname", "CN=Cindar Prototipo", "-validity", "10000")
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        res = work / "res" / "drawable-nodpi"
        res.mkdir(parents=True)
        shutil.copyfile(prototipo / "referencias/icone.png", res / "icone.png")
        aapt = shutil.which("aapt2", path=str(tools))
        executar(aapt, "compile", "--dir", res.parent, "-o", work / "res.zip")
        apk = work / "jogo.apk"
        executar(aapt, "link", "-I", plataforma, "--manifest", fonte / "AndroidManifest.xml",
                 "-o", apk, work / "res.zip")
        classes = work / "classes"
        classes.mkdir()
        executar("javac", "-encoding", "UTF-8", "-source", "8", "-target", "8", "-bootclasspath",
                 plataforma, "-d", classes, fonte / "Jogo.java")
        executar("jar", "cf", work / "classes.jar", "-C", classes, ".")
        executar("java", "-cp", tools / "lib/d8.jar", "com.android.tools.r8.D8",
                 "--min-api", "24", "--lib", plataforma, "--output", work, work / "classes.jar")
        with zipfile.ZipFile(apk, "a", compression=zipfile.ZIP_DEFLATED) as pacote:
            pacote.write(work / "classes.dex", "classes.dex")
            arquivos = [prototipo / "index.html", prototipo / "estilo.css", *prototipo.glob("*.js")]
            for pasta in ["arte", "referencias", "retratos", "interiores-fazenda", "evidencia/comparador"]:
                arquivos.extend(p for p in (prototipo / pasta).rglob("*")
                                if p.suffix.lower() in {".png", ".jpg", ".webp", ".mp4", ".js"})
            sprites = prototipo.parent / "Assets/_Game/Resources/EnemySprites"
            arquivos.extend(sprites.glob("*.png"))
            for arquivo in arquivos:
                pacote.write(arquivo, "assets/" + arquivo.relative_to(prototipo.parent).as_posix())
        alinhado = work / "alinhado.apk"
        executar(shutil.which("zipalign", path=str(tools)), "-f", "4", apk, alinhado)
        destino.parent.mkdir(parents=True, exist_ok=True)
        signer = ["java", "-jar", tools / "lib/apksigner.jar"]
        executar(*signer, "sign", "--ks", chave, "--ks-pass", "pass:android",
                 "--v4-signing-enabled", "false", "--out", destino, alinhado)
        executar(*signer, "verify", "--verbose", destino)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build_tools", type=Path)
    parser.add_argument("android_jar", type=Path)
    parser.add_argument("apk", type=Path)
    args = parser.parse_args()
    montar(args.build_tools.resolve(), args.android_jar.resolve(), args.apk.resolve())
