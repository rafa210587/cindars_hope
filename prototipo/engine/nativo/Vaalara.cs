using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

internal static class Vaalara {
    static string Navegador() {
        var pastas = new[] { Environment.SpecialFolder.ProgramFilesX86,
            Environment.SpecialFolder.ProgramFiles, Environment.SpecialFolder.LocalApplicationData };
        foreach (var arquivo in new[] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" })
        foreach (var pasta in pastas) {
            string raiz = Environment.GetFolderPath(pasta);
            if (String.IsNullOrEmpty(raiz)) continue;
            string exe = Path.Combine(raiz, arquivo);
            if (File.Exists(exe)) return exe;
        }
        throw new FileNotFoundException("Instale Microsoft Edge ou Google Chrome.");
    }

    [STAThread]
    static int Main(string[] args) {
        bool conferir = Array.IndexOf(args,"--verificar") >= 0;
        try {
            string raiz = AppDomain.CurrentDomain.BaseDirectory;
            string entrada = Array.IndexOf(args,"--jogar") >= 0 ? "index.html" : "editor.html";
            foreach(var nome in new[]{"index.html","editor.html","campanha.js","base.js","manifesto.json","saves.js"})
                if(!File.Exists(Path.Combine(raiz,nome))) throw new FileNotFoundException("Extraia a pasta completa. Falta " + nome);
            string navegador = Navegador();
            if (conferir) return 0;
            string uri = new Uri(Path.Combine(raiz,entrada)).AbsoluteUri;
            using(Process.Start(new ProcessStartInfo(navegador,"--app=\"" + uri + "\""){UseShellExecute=false})) {}
            return 0;
        } catch (Exception erro) {
            if(!conferir) MessageBox.Show(erro.Message,"Vaalara");
            return 1;
        }
    }
}
