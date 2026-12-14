using System;
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace CindarsHope.UI.Map
{
    // Written from the materialized schedule anchors by CreateMvpTownScene after resolving work pockets.
    internal static class TownMapWorkSites
    {
        private static Dictionary<string,Vector2> _sites;

        internal static bool TryGet(string npcId, out Vector2 position)
        {
            if (_sites == null)
            {
                _sites = new Dictionary<string,Vector2>(StringComparer.Ordinal);
                var asset = Resources.Load<TextAsset>("VaalaraTownWorkSites");
                if (asset != null)
                {
                    foreach (var line in asset.text.Split('\n'))
                    {
                        var fields = line.Trim().Split('\t');
                        if (fields.Length == 3 &&
                            float.TryParse(fields[1],NumberStyles.Float,CultureInfo.InvariantCulture,out var x) &&
                            float.TryParse(fields[2],NumberStyles.Float,CultureInfo.InvariantCulture,out var y))
                            _sites[fields[0]] = new Vector2(x,y);
                    }
                }
            }
            return _sites.TryGetValue(npcId, out position);
        }
    }
}
