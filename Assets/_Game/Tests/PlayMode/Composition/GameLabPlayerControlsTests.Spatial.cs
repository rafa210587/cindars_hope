#if UNITY_EDITOR
using System.Collections.Generic;
using CindarsHope.Cave.Runtime;
using CindarsHope.Combat;
using UnityEngine;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        sealed class SpatialDrill
        {
            readonly HashSet<Vector2Int> floor;
            readonly Vector2 offset;
            readonly int walls = LayerMask.GetMask("WorldSolid");
            readonly List<Vector2> threats = new();
            Vector2 surroundedAt;
            Vector2Int previous, entrance, direction;
            bool started;

            public SpatialDrill(VisitedLevelSnapshot map)
            {
                floor = new HashSet<Vector2Int>(map.WalkableTilesList);
                offset = new Vector2(map.Width, map.Height) * .5f;
            }

            public bool Observe(Trial t, Vector2 position)
            {
                return t.exercise == "cerco" ? Escape(t, position) :
                    Cross(t, Vector2Int.RoundToInt(position + offset));
            }

            bool Escape(Trial t, Vector2 position)
            {
                threats.Clear();
                foreach (var e in EnemyHealth.ActiveInstances)
                {
                    if (!e || !e.isActiveAndEnabled || e.IsDead) continue;
                    Vector2 delta = (Vector2)e.transform.position - position;
                    if (delta.sqrMagnitude > 9 || Physics2D.Linecast(position, e.transform.position, walls).collider)
                        continue;
                    foreach (var other in threats)
                    {
                        float angle = Vector2.Angle(delta, other);
                        t.angle = Mathf.Max(t.angle, Mathf.FloorToInt(angle));
                        if (angle < 120 || t.triggerFrame != 0) continue;
                        t.triggerFrame = t.keys.Count;
                        surroundedAt = position;
                        Debug.Log($"Academia surrounded frame={t.triggerFrame} angle={angle:F1} pos={position}");
                    }
                    threats.Add(delta);
                }
                if (t.triggerFrame == 0) return false;
                t.clearFrames = threats.Count == 0 && Vector2.Distance(position, surroundedAt) >= 3f
                    ? t.clearFrames + 1 : 0;
                return t.clearFrames * t.step >= .5f;
            }

            // Count the full contiguous cross-section, stopping once it is wider than three tiles.
            int Width(Vector2Int cell, Vector2Int side)
            {
                int width = 1;
                for (int sign = -1; sign <= 1; sign += 2)
                    for (int n = 1; width < 4 && floor.Contains(cell + side * (n * sign)); n++) width++;
                return width;
            }

            bool Cross(Trial t, Vector2Int cell)
            {
                if (!started) { previous = cell; started = true; return false; }
                if (cell == previous) return false;
                var step = cell - previous;
                var from = previous;
                previous = cell;
                if (!floor.Contains(cell) || !floor.Contains(from) || step.sqrMagnitude > 2)
                {
                    t.triggerFrame = 0;
                    return false;
                }
                if (t.triggerFrame == 0)
                {
                    foreach (var axis in Axes)
                    {
                        if (Vector2.Dot(step, axis) == 0) continue;
                        var side = new Vector2Int(-axis.y, axis.x);
                        int width = Width(cell, side);
                        if (width > 3 || Width(from, side) <= 3) continue;
                        entrance = cell;
                        direction = axis * (int)Vector2.Dot(step, axis);
                        t.width = width;
                        t.length = 1;
                        t.triggerFrame = t.keys.Count;
                        Debug.Log($"Academia corridor entry={cell} axis={direction} width={width}");
                        break;
                    }
                    return false;
                }
                int span = (int)Vector2.Dot(cell - entrance, direction);
                int currentWidth = Width(cell, new Vector2Int(-direction.y, direction.x));
                if (span >= 0 && currentWidth <= 3)
                {
                    t.width = Mathf.Max(t.width, currentWidth);
                    t.length = Mathf.Max(t.length, span + 1);
                    return false;
                }
                if (span >= 4 && currentWidth > 3 && Vector2.Dot(step, direction) > 0)
                {
                    Debug.Log($"Academia corridor exit={cell} width={t.width} length={span}");
                    return true;
                }
                t.triggerFrame = 0;
                return false;
            }

            static readonly Vector2Int[] Axes = { Vector2Int.right, Vector2Int.up };
        }
    }
}
#endif
