#if UNITY_EDITOR
using System;
using System.Collections;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using CindarsHope.Cave.Runtime;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player;
using CindarsHope.Save;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        static string AcademyFolder()
        {
            string name = Environment.GetEnvironmentVariable("VAALARA_LAB_SESSION");
            if (string.IsNullOrEmpty(name)) Assert.Ignore("Selecione uma sessão da academia pelo runner.");
            Assert.IsTrue(System.Text.RegularExpressions.Regex.IsMatch(name, @"\A[a-zA-Z0-9_-]{1,60}\z"));
            return Path.GetFullPath(Path.Combine(Application.dataPath, "..", "Library", "GameLab", "Academia", name));
        }

        static string AcademySavePath()
        {
            string file = Path.GetFullPath(((SaveManager)GameBootstrap.Instance.SaveManager).SaveFilePath);
            var root = Path.GetFullPath(Path.Combine(Application.temporaryCachePath, "town-interior-save-tests"));
            Assert.IsTrue(file.StartsWith(root + Path.DirectorySeparatorChar, StringComparison.Ordinal));
            return file;
        }

        static string Digest(byte[] bytes)
        {
            using var sha = SHA256.Create();
            return BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-", "");
        }

        [UnityTest, Timeout(180000)]
        public IEnumerator CaptureAcademy()
        {
            var dir = AcademyFolder();
            Assert.IsFalse(Directory.Exists(dir), "Sessão já existe. Use outro nome ou repita a sessão.");
            yield return NewCampaign();
            yield return EnterCave();
            string seed = CaveRunManager.Instance.CaveRunSeed;
            int floor = CaveRunManager.Instance.CurrentCaveLevel;
            string layout = CaveRunManager.Instance.State.VisitedLevelSnapshots[floor].LayoutHash;
            yield return ReturnToFarm();
            yield return SaveAcademy(dir, "partida", seed, floor, layout);
        }

        static IEnumerator SaveAcademy(string dir, string name, string seed, int floor, string layout)
        {
            string file = AcademySavePath();
            string saved = null;
            void Saved(GameSavedEvent e) { if (e.WasSuccessful) saved = e.SavePath; }
            GameEventBus.Subscribe<GameSavedEvent>(Saved);
            try
            {
                yield return Press(KeyCode.Escape);
                Assert.AreEqual(ModalType.Pause, GameBootstrap.Instance.ModalManager.CurrentModal);
                yield return SelectAction("Salvar agora", "Save now");
                Assert.AreEqual(file, saved);
            }
            finally { GameEventBus.Unsubscribe<GameSavedEvent>(Saved); }
            var run = JsonUtility.FromJson<GameSaveData>(File.ReadAllText(file)).CaveRun;
            Assert.AreEqual(seed, run.RunSeed);
            Assert.AreEqual(floor, run.CurrentLevel);
            Assert.IsNotEmpty(layout);
            Assert.IsTrue(run.VisitedLevelSnapshots.Any(s => s.LayoutHash == layout) ||
                run.CurrentLevelSnapshot?.LayoutHash == layout);
            Directory.CreateDirectory(dir);
            File.Copy(file, Path.Combine(dir, name + ".json"));
            var hash = Digest(File.ReadAllBytes(file));
            File.WriteAllText(Path.Combine(dir, name + ".sha256"), hash);
            Debug.Log($"Academia capture seed={seed} floor={floor} layout={layout} save={hash}");
        }
    }
}
#endif
