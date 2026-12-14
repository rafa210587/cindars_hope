using System;
using System.Collections;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Localization;
using CindarsHope.Player;
using CindarsHope.Save;
using CindarsHope.UI.Map;
using CindarsHope.World.Scenes;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.UI.Title
{
    internal static class VaalaraJourneyLaunch
    {
        internal static void Begin(SaveManager save, bool fromTitle, bool resume, Action close,
            string scene = null, MapLocation location = null, Type interactable = null, Action open = null, bool interact = true, int floor = 0, Action setup = null)
        {
            if (save == null) return;
            bool started = save.BeginTestJourney(fromTitle, resume, ready =>
            {
                if (!ready) return;
                close();
                save.StartCoroutine(Travel(save, scene, location, interactable, open, interact, floor, setup));
            });
            if (!started) Notify("Não foi possível abrir a cópia de teste.", "Could not open the test copy.");
        }

        private static IEnumerator Travel(SaveManager save, string scene, MapLocation place, Type type, Action open, bool interact, int floor, Action setup)
        {
            yield return null;
            if (scene != null && SceneManager.GetActiveScene().name != scene)
            {
                string spawn = scene == SceneNames.Town ? "town_default" : "farm_default";
                var result = SceneTransitionRouter.Execute(new SceneTransitionRequest(SceneManager.GetActiveScene().name, scene, spawn, "playtest"));
                if (!result.Succeeded) { Notify("Viagem indisponível.", "Travel unavailable."); yield break; }
                float end = Time.realtimeSinceStartup + 30;
                while (SceneManager.GetActiveScene().name != scene && Time.realtimeSinceStartup < end) yield return null;
                if (SceneManager.GetActiveScene().name != scene) yield break;
                yield return null;
            }
            var player = PlayerController.ActiveInstance;
            MonoBehaviour target = null;
            if (type != null)
            {
                foreach (var root in SceneManager.GetActiveScene().GetRootGameObjects())
                {
                    target = root.GetComponentInChildren(type) as MonoBehaviour;
                    if (target != null) break;
                }
                if (target == null) { Notify("Este ponto ainda não está acessível.", "This location is currently unavailable."); yield break; }
            }
            if (player != null && (target != null || place?.HasPosition == true))
            {
                Vector2 center = target != null ? (Vector2)target.transform.position : place.WorldPosition;
                var body = player.GetComponent<Rigidbody2D>();
                for (int radius = 1; radius <= 6; radius++)
                {
                    bool placed = false;
                    for (int side = 0; side < 8; side++)
                    {
                        Vector2 offset = Quaternion.Euler(0,0,side*45) * Vector2.down;
                        var pos = center + offset * (.65f * radius);
                        bool blocked = false;
                        foreach (var hit in Physics2D.OverlapCircleAll(pos,.3f))
                            if (!hit.isTrigger && !hit.transform.IsChildOf(player.transform)) { blocked = true; break; }
                        if (blocked) continue;
                        player.transform.position = new Vector3(pos.x,pos.y,player.transform.position.z);
                        if (body != null) {body.position = pos;body.linearVelocity = Vector2.zero;}
                        placed = true; break;
                    }
                    if (placed) break;
                }
            }
            setup?.Invoke();
            save.SaveGame();
            if (interact && target is IInteractable action && player != null && action.CanInteract(player.gameObject))
                action.Interact(player.gameObject);
            if (floor > 0)
            {
                float end=Time.realtimeSinceStartup+30;
                while(SceneManager.GetActiveScene().name!=SceneNames.CaveRuntime && Time.realtimeSinceStartup<end) yield return null;
                yield return null;
                var run=CindarsHope.Cave.Runtime.CaveRunManager.Instance;
                var level=run!=null?run.GetComponent<CindarsHope.Cave.CaveLevelRuntimeController>():null;
                if(level!=null && save.IsInTestJourney)
                {
                    run.EnterLevel(floor);
                    level.SetSpawnAnchorForNextGeneration(CindarsHope.Cave.Runtime.CaveSpawnAnchor.Entrance);
                    level.GenerateCurrentLevel();
                    if(!level.IsBossFightActive)save.SaveGame();
                }
            }
            open?.Invoke();
        }
        internal static void Notify(string pt,string en) => GameEventBus.Publish(new NotificationToastRequestedEvent(LocalizationService.Text(pt,en)));
    }
}
