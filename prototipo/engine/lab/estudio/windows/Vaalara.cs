using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;

internal static class Vaalara
{
    private static Stream Conteudo()
    {
        var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("projeto.html");
        if (stream == null || stream.Length == 0)
            throw new InvalidDataException("O executável não contém um projeto HTML.");
        return stream;
    }

    private static string Hash(Stream stream)
    {
        using (var sha = SHA256.Create())
            return BitConverter.ToString(sha.ComputeHash(stream)).Replace("-", "");
    }

    private static string Navegador()
    {
        var pastas = new[] {
            Environment.SpecialFolder.ProgramFilesX86,
            Environment.SpecialFolder.ProgramFiles,
            Environment.SpecialFolder.LocalApplicationData
        };
        foreach (var arquivo in new[] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" })
        foreach (var pasta in pastas)
        {
            string raiz = Environment.GetFolderPath(pasta);
            if (String.IsNullOrEmpty(raiz)) continue;
            string exe = Path.Combine(raiz, arquivo);
            if (File.Exists(exe)) return exe;
        }
        throw new FileNotFoundException("Instale Microsoft Edge ou Google Chrome para abrir este jogo.");
    }

    private static string Preparar(string hash)
    {
        var raiz = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        if (String.IsNullOrEmpty(raiz)) throw new IOException("Pasta local indisponível.");
        string pasta = Path.Combine(raiz, "Vaalara", "Projetos", hash);
        Directory.CreateDirectory(pasta);
        string destino = Path.Combine(pasta, "index.html");
        if (!File.Exists(destino))
        {
            string temporario = Path.Combine(pasta, Guid.NewGuid().ToString("N") + ".tmp");
            bool criado = false;
            try
            {
                using (var saida = new FileStream(temporario, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                using (var dados = Conteudo())
                {
                    criado = true;
                    dados.CopyTo(saida);
                }
                // Duas aberturas simultâneas podem disputar o primeiro acesso.
                try { File.Move(temporario, destino); }
                catch (IOException) { if (!File.Exists(destino)) throw; }
            }
            finally { if (criado && File.Exists(temporario)) File.Delete(temporario); }
        }
        using (var existente = File.OpenRead(destino))
        {
            if (Hash(existente) != hash)
                throw new InvalidDataException("Há um arquivo local diferente. Ele foi preservado em " + destino);
        }
        return destino;
    }

    [STAThread]
    private static int Main(string[] args)
    {
        bool verificar = args.Length == 1 && args[0] == "--verificar";
        try
        {
            string hash;
            using (var dados = Conteudo()) hash = Hash(dados);
            if (verificar)
            {
                Console.WriteLine(hash);
                return 0;
            }
            string exe = Navegador();
            string uri = new Uri(Preparar(hash)).AbsoluteUri;
            using (Process.Start(new ProcessStartInfo(exe, "--app=\"" + uri + "\"") { UseShellExecute = false })) { }
            return 0;
        }
        catch (Exception e)
        {
            if (verificar) Console.Error.WriteLine(e.Message);
            else MessageBox.Show(e.Message, "Vaalara", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
