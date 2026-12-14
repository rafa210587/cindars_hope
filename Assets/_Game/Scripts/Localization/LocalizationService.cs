namespace CindarsHope.Localization
{
    /// <summary>Selected language is a device preference shared across campaign slots.</summary>
    public static class LocalizationService
    {
        private const string Preference = "CindarsHope.Language";
        private static string _language;
        public static string Language => _language ??= (UnityEngine.PlayerPrefs.GetString(Preference, LocalizationStringTable.DefaultLanguage) == "en" ? "en" : LocalizationStringTable.DefaultLanguage);
        public static bool IsEnglish => Language == "en";
        public static event System.Action LanguageChanged;

        public static void SetLanguage(string language)
        {
            if (language != "en" && language != LocalizationStringTable.DefaultLanguage)
                throw new System.ArgumentOutOfRangeException(nameof(language));
            if (language == Language) return;
            _language = language;
            UnityEngine.PlayerPrefs.SetString(Preference, language);
            UnityEngine.PlayerPrefs.Save();
            LanguageChanged?.Invoke();
        }

        public static string Text(string portuguese, string english) => IsEnglish ? english : portuguese;

        private static PresentationDictionary _english;
        private static PresentationDictionary _portuguese;

        public static string Display(string source)
        {
            var dictionary = IsEnglish
                ? (_english ??= PresentationDictionary.Load("en"))
                : (_portuguese ??= PresentationDictionary.Load("pt"));
            return dictionary.Resolve(source);
        }

        /// <summary>
        /// Resolves <paramref name="id"/> in the selected language.
        /// - id present in the table  => the stored value.
        /// - id absent (non-empty)    => the id itself (deterministic, visible fallback).
        /// - id null or empty         => the argument is returned unchanged (null -> null, "" -> "").
        /// Never throws; never returns a surprise empty string for a present key.
        /// </summary>
        public static string Get(string id)
        {
            if (string.IsNullOrEmpty(id))
            {
                // Edge: preserve the argument exactly (deterministic, documented â€” CA-3).
                return id;
            }

            if (LocalizationStringTable.TryGetValue(id, out var value) && value != null)
            {
                return value;
            }

            // Missing key => fall back to the id (parity with the legacy "?? QuestId" â€” CA-2).
            return id;
        }

        /// <summary>
        /// Tries to resolve <paramref name="id"/>.
        /// Returns true and the stored value when the key exists; otherwise returns false and sets
        /// <paramref name="value"/> to the resolved fallback from <see cref="Get"/> (the id, or the
        /// null/empty argument) so callers can use <paramref name="value"/> directly either way.
        /// </summary>
        public static bool TryGet(string id, out string value)
        {
            if (!string.IsNullOrEmpty(id)
                && LocalizationStringTable.TryGetValue(id, out var stored)
                && stored != null)
            {
                value = stored;
                return true;
            }

            value = Get(id);
            return false;
        }

        /// <summary>True when the table has a resolvable entry for <paramref name="id"/>.</summary>
        public static bool Has(string id)
        {
            return LocalizationStringTable.Contains(id);
        }
    }
}
