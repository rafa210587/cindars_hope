using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace CindarsHope.Localization
{
    // Keeps the original copy of labels authored in a scene, including inactive shop tabs.
    internal sealed class SceneLabelLocalization : MonoBehaviour
    {
        private readonly List<Label> _labels = new List<Label>();

        private sealed class Label
        {
            internal Text View;
            internal string Source;
            internal string Last;
        }

        private void OnEnable()
        {
            SceneManager.sceneLoaded += OnSceneLoaded;
            SceneManager.sceneUnloaded += OnSceneUnloaded;
            LocalizationService.LanguageChanged += Refresh;
            for (int i = 0; i < SceneManager.sceneCount; i++)
                Register(SceneManager.GetSceneAt(i));
        }

        private void OnDisable()
        {
            SceneManager.sceneLoaded -= OnSceneLoaded;
            SceneManager.sceneUnloaded -= OnSceneUnloaded;
            LocalizationService.LanguageChanged -= Refresh;
            _labels.Clear();
        }

        private void OnSceneLoaded(Scene scene, LoadSceneMode mode) => Register(scene);
        private void OnSceneUnloaded(Scene scene) => _labels.RemoveAll(label => !label.View || label.View.gameObject.scene == scene);

        private void Register(Scene scene)
        {
            if (!scene.isLoaded) return;
            foreach (var root in scene.GetRootGameObjects())
            foreach (var view in root.GetComponentsInChildren<Text>(true))
            {
                if (string.IsNullOrWhiteSpace(view.text) || view.GetComponentInParent<InputField>(true)) continue;
                var label = new Label { View = view, Source = view.text, Last = view.text };
                _labels.Add(label);
                Render(label);
            }
        }

        private void Refresh()
        {
            foreach (var label in _labels)
                if (label.View) Render(label);
        }

        private static void Render(Label label)
        {
            if (label.View.text != label.Last) label.Source = label.View.text;
            label.Last = LocalizationService.Display(label.Source);
            label.View.text = label.Last;
        }
    }
}
