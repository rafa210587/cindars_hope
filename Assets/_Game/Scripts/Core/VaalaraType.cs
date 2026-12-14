using UnityEngine;

namespace CindarsHope.Core
{
    /// <summary>The same font stacks used by the playable prototype, with platform fallbacks.</summary>
    public static class VaalaraType
    {
        private static Font _heading, _body;
        public static Font Heading => _heading != null ? _heading : _heading = Resolve(new[] { "Georgia", "Times New Roman", "Noto Serif", "serif" });
        public static Font Body => _body != null ? _body : _body = Resolve(new[] { "Segoe UI", "Helvetica Neue", "Roboto", "Arial", "sans-serif" });

        private static Font Resolve(string[] families)
        {
            var font = Font.CreateDynamicFontFromOSFont(families, 16);
            return font != null ? font : Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        }
    }
}
