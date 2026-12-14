using System;
using System.IO;
using CindarsHope.Save.Migrations;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using UnityEngine;

namespace CindarsHope.Save
{
    public partial class SaveManager
    {
        public bool IsInTestJourney { get; private set; }
        public bool HasLastTestJourney => File.Exists(JourneySavePath);
        private string JourneyDirectory => Path.Combine(Path.GetDirectoryName(CampaignSavePath), "playtest");
        private string JourneySavePath => Path.Combine(JourneyDirectory, "journey.json");
        private string JourneyCheckpoint => Path.Combine(JourneyDirectory, "campaign-return.json");
        private bool _journeyTransition;
        private bool _journeyReturning;
        private Action<bool> _onJourneyReady;

        public bool BeginTestJourney(bool fromTitle, bool resumeLast, Action<bool> ready)
        {
            if (_journeyTransition || (resumeLast && !HasLastTestJourney)) return false;
            try
            {
                Directory.CreateDirectory(JourneyDirectory);
                if (!IsInTestJourney)
                {
                    if (fromTitle && File.Exists(CampaignSavePath))
                    {
                        if (!TryReadSaveWithMigration(CampaignSavePath, false, out var existing, out _)) return false;
                        SaveBackupService.WriteTextSafely(JourneyCheckpoint, JsonUtility.ToJson(existing, true));
                    }
                    else if (!SaveTo(JourneyCheckpoint, CampaignSavePath)) return false;
                }
                if (!resumeLast)
                    SaveBackupService.WriteTextSafely(JourneySavePath, File.ReadAllText(JourneyCheckpoint));
                bool previous = IsInTestJourney;
                IsInTestJourney = true;
                return StartJourneyLoad(JourneySavePath, false, ok =>
                {
                    if (!ok) IsInTestJourney = previous;
                    ready?.Invoke(ok);
                });
            }
            catch (IOException e) { Debug.LogWarning(e.Message, this); return false; }
            catch (UnauthorizedAccessException e) { Debug.LogWarning(e.Message, this); return false; }
        }

        public bool ReturnFromTestJourney(Action<bool> ready = null)
        {
            if (!IsInTestJourney || _journeyTransition || !File.Exists(JourneyCheckpoint)) return false;
            if (!TryGetActiveCaveBossFightGuard(out _) && !SaveGame()) return false;
            return StartJourneyLoad(JourneyCheckpoint, true, ready);
        }

        private bool StartJourneyLoad(string path, bool returning, Action<bool> ready)
        {
            _journeyTransition = true;
            _journeyReturning = returning;
            _onJourneyReady = ready;
            GameEventBus.Subscribe<GameLoadedEvent>(FinishJourneyTransition);
            return LoadFrom(path);
        }

        private void FinishJourneyTransition(GameLoadedEvent result)
        {
            if (!_journeyTransition) return;
            GameEventBus.Unsubscribe<GameLoadedEvent>(FinishJourneyTransition);
            if (_journeyReturning && result.WasSuccessful) { _autosaveDeferred=false; IsInTestJourney=false; }
            var ready = _onJourneyReady;
            _onJourneyReady = null;
            _journeyReturning = _journeyTransition = false;
            ready?.Invoke(result.WasSuccessful);
        }
    }
}
