using System;
using System.Collections.Generic;
using System.Text;
using UnityEngine;

namespace CindarsHope.Localization
{
    // Authored dialogue, legacy panels and world labels share the same presentation dictionary.
    // Game state and serialized identifiers continue to use their original values.
    internal sealed class PresentationDictionary
    {
        private readonly Dictionary<string, string> _recent = new Dictionary<string, string>(StringComparer.Ordinal);
        private readonly Dictionary<string, string> _entries = new Dictionary<string, string>(StringComparer.Ordinal);
        private readonly Dictionary<string, List<string>> _phrases = new Dictionary<string, List<string>>(StringComparer.Ordinal);

        internal static PresentationDictionary Load(string locale)
        {
            var dictionary = new PresentationDictionary();
            var asset = Resources.Load<TextAsset>("VaalaraLegacyLocales");
            if (asset == null) return dictionary;
            foreach (var row in asset.text.Split('\n'))
            {
                var cells = row.TrimEnd('\r').Split('\t');
                if (cells.Length != 3 || cells[0] != locale) continue;
                var source = cells[1];
                dictionary._entries[source] = cells[2];
                int end = EndOfWord(source, 0);
                if (end == 0) continue;
                var word = source.Substring(0, end);
                if (!dictionary._phrases.TryGetValue(word, out var phrases))
                    dictionary._phrases[word] = phrases = new List<string>();
                phrases.Add(source);
            }
            foreach (var phrases in dictionary._phrases.Values)
                phrases.Sort((a,b) => b.Length.CompareTo(a.Length));
            return dictionary;
        }

        private static bool Word(char c) => char.IsLetterOrDigit(c) || c == '_';

        private static int EndOfWord(string text, int start)
        {
            int end = start;
            while (end < text.Length && Word(text[end])) end++;
            return end;
        }

        public string Resolve(string source)
        {
            if (string.IsNullOrEmpty(source)) return source;
            if (_entries.TryGetValue(source, out var exact)) return exact;
            if (_recent.TryGetValue(source, out var cached)) return cached;
            StringBuilder result = null;
            int copied = 0;
            for (int start = 0; start < source.Length;)
            {
                if (!Word(source[start])) { start++; continue; }
                int end = EndOfWord(source, start);
                if (_phrases.TryGetValue(source.Substring(start, end - start), out var phrases))
                {
                    foreach (var phrase in phrases)
                    {
                        int next = start + phrase.Length;
                        if (next > source.Length || next < source.Length && Word(source[next])) continue;
                        if (string.CompareOrdinal(source, start, phrase, 0, phrase.Length) != 0) continue;
                        result ??= new StringBuilder(source.Length);
                        result.Append(source, copied, start - copied);
                        result.Append(_entries[phrase]);
                        end = copied = next;
                        break;
                    }
                }
                start = end;
            }
            var translated = result == null ? source : result.Append(source, copied, source.Length - copied).ToString();
            if (_recent.Count >= 512) _recent.Clear();
            _recent[source] = translated;
            return translated;
        }
    }
}
