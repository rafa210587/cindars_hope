#if UNITY_EDITOR
using System.Collections.Generic;
using CindarsHope.Cave.Runtime;
using CindarsHope.Combat;
using UnityEngine;

namespace CindarsHope.Tests.PlayMode.Composition
{
    // Reads the same floor plan as the Atlas. Output is a direction for the keyboard only.
    internal sealed class GameLabCaveRoute
    {
        readonly HashSet<Vector2Int> floor;
        readonly Vector2 offset;
        readonly Vector2Int exit;
        readonly Dictionary<Vector2Int, int> delays;
        readonly Stack<Vector2Int> path = new();
        readonly HashSet<(Vector2Int from, Vector2Int to)> failedSteps = new();
        float lastAdvance;
        int stalls, replans;
        Vector2Int lastBlock;
        float nextScan;
        readonly HashSet<EnemyHealth> seen = new();
        readonly int walls = LayerMask.GetMask("WorldSolid");
        readonly Collider2D[] obstacles = new Collider2D[16];
        readonly Collider2D feet;
        readonly ContactFilter2D solids;
        readonly Vector2 footOffset, footprint;
        readonly HashSet<Vector2Int> occupied = new();
        internal bool NearExit(Vector2 position) => Vector2.Distance(position + offset, exit) < 1.45f;

        internal GameLabCaveRoute(VisitedLevelSnapshot map, Dictionary<Vector2Int, int> memory, Rigidbody2D body = null)
        {
            delays = memory;
            floor = new HashSet<Vector2Int>(map.WalkableTilesList);
            offset = new Vector2(map.Width, map.Height) * .5f;
            exit = Vector2Int.RoundToInt(map.ExitPosition);
            if (!body) return;
            foreach (var shape in body.GetComponents<Collider2D>())
            {
                if (!shape.enabled || shape.isTrigger) continue;
                feet = shape;
                footOffset = (Vector2)shape.bounds.center - body.position;
                footprint = (Vector2)shape.bounds.size + Vector2.one * .035f;
                var filter = new ContactFilter2D { useTriggers = false };
                filter.SetLayerMask(Physics2D.GetLayerCollisionMask(shape.gameObject.layer));
                solids = filter;
                break;
            }
        }

        // Use the Atlas footprint locally. Moving combatants have their own risk cost.
        bool Obstructed(Vector2Int cell)
        {
            if (!feet || cell == exit) return false;
            int count = Physics2D.OverlapBox((Vector2)cell - offset + footOffset, footprint, 0, solids, obstacles);
            for (int i = 0; i < count; i++)
            {
                var other = obstacles[i];
                if (other.attachedRigidbody == feet.attachedRigidbody ||
                    other.attachedRigidbody && other.attachedRigidbody.bodyType != RigidbodyType2D.Static ||
                    Physics2D.GetIgnoreCollision(feet, other)) continue;
                return true;
            }
            return false;
        }

        internal void NoteDamage(Vector2 position, int amount, string source)
        {
            var hit = Vector2Int.RoundToInt(position + offset);
            if (amount <= 0 || !floor.Contains(hit)) return;
            for (int x = -2; x <= 2; x++)
            for (int y = -2; y <= 2; y++)
            {
                int weight = 5 - x*x - y*y;
                var cell = hit + new Vector2Int(x, y);
                if (weight <= 0 || !floor.Contains(cell)) continue;
                delays.TryGetValue(cell, out int old);
                delays[cell] = Mathf.Min(500, old + weight * amount);
            }
            Debug.Log($"GameLab controls=danger cell={hit} damage={amount} source={source}");
        }

        internal Vector2 Steer(Vector2 position, bool advance = false)
        {
            var grid = position + offset;
            var here = Vector2Int.RoundToInt(grid);
            if (!floor.Contains(here) || NearExit(position)) return default;
            if ((stalls >= 5 || replans >= 20) && (lastBlock - here).sqrMagnitude > 9)
            {
                stalls = 0;
                replans = 0;
                path.Clear();
                Debug.Log($"GameLab controls=resumePath from={here} lastBlock={lastBlock}");
            }
            if (Time.time >= nextScan && replans < 20 && stalls < 5)
            {
                nextScan = Time.time + .4f;
                foreach (var enemy in EnemyHealth.ActiveInstances)
                {
                    if (!enemy || !enemy.isActiveAndEnabled || enemy.IsDead) continue;
                    Vector2 point = enemy.transform.position;
                    float distance = (position - point).sqrMagnitude;
                    if (distance < 9 || distance > 64 || seen.Contains(enemy) ||
                        Physics2D.Linecast(position, point, walls).collider) continue;
                    seen.Add(enemy);
                    path.Clear();
                }
            }
            // A dash can carry the player past several waypoints in one physics step.
            if (advance && stalls == 0 && path.Count > 1)
            {
                int skip = 0, index = 0;
                foreach (var cell in path)
                {
                    if (index > 5) break;
                    Vector2 displacement = (Vector2)cell - grid;
                    if (index > 0 && displacement.sqrMagnitude <= 4.01f &&
                        !Physics2D.CircleCast(position, .25f, displacement.normalized, displacement.magnitude, walls).collider)
                        skip = index;
                    index++;
                }
                while (skip-- > 0) { path.Pop(); lastAdvance = Time.time; }
            }
            while (path.Count > 0 && Vector2.Distance(grid, path.Peek()) < .19f)
            {
                path.Pop();
                lastAdvance = Time.time;
            }
            if (path.Count > 0 && (Time.time - lastAdvance > 1.6f || Vector2.Distance(grid, path.Peek()) > 2.2f))
            {
                var blocked = path.Peek();
                if ((blocked - here).sqrMagnitude is 1 or 2)
                    failedSteps.Add((here, blocked));
                delays.TryGetValue(blocked, out int cost);
                delays[blocked] = cost + 100;
                path.Clear();
                stalls = (lastBlock - here).sqrMagnitude > 9 ? 1 : stalls + 1;
                lastBlock = here;
                replans++;
                Debug.Log($"GameLab controls=reroute from={here} blocked={blocked} stalls={stalls}");
            }
            // Return control to the Atlas if a physical obstacle cannot be bypassed on this grid.
            if (stalls >= 5 || replans >= 20) return default;
            if (path.Count > 0 && path.Peek() != here && Obstructed(path.Peek()) && occupied.Add(path.Peek()))
            {
                Debug.Log($"GameLab controls=obstacle from={here} cell={path.Peek()}");
                path.Clear();
            }
            if (path.Count == 0)
            {
                Plan(here);
                lastAdvance = Time.time;
                if (path.Count == 0)
                {
                    // The same bend may be passable after approaching it from the Atlas.
                    lastBlock = here;
                    failedSteps.Clear();
                    stalls = 5;
                    return default;
                }
                Debug.Log($"GameLab controls=path cells={path.Count} destination={exit} replans={replans} remembered={delays.Count}");
            }
            return ((Vector2)path.Peek() - grid).normalized;
        }

        void Plan(Vector2Int start)
        {
            var costs = new Dictionary<Vector2Int, int>(delays);
            foreach (var enemy in EnemyHealth.ActiveInstances)
            {
                if (!enemy || enemy.IsDead || !enemy.isActiveAndEnabled) continue;
                var center = Vector2Int.RoundToInt((Vector2)enemy.transform.position + offset);
                if ((center - start).sqrMagnitude > 64 ||
                    Physics2D.Linecast((Vector2)start - offset, enemy.transform.position, walls).collider)
                    continue;
                for (int x = -2; x <= 2; x++)
                for (int y = -2; y <= 2; y++)
                {
                    var cell = center + new Vector2Int(x, y);
                    costs.TryGetValue(cell, out int penalty);
                    costs[cell] = penalty + Mathf.Max(0, 5 - x*x - y*y) * 4;
                }
            }
            var best = new Dictionary<Vector2Int, int> { [start] = 0 };
            var previous = new Dictionary<Vector2Int, Vector2Int>();
            var priority = Comparer<(int estimate, int order, Vector2Int cell)>.Create((a, b) =>
                a.estimate == b.estimate ? a.order.CompareTo(b.order) : a.estimate.CompareTo(b.estimate));
            var open = new SortedSet<(int estimate, int order, Vector2Int cell)>(priority);
            var closed = new HashSet<Vector2Int>();
            int order = 0;
            open.Add((0, order, start));
            while (open.Count > 0)
            {
                var first = open.Min;
                open.Remove(first);
                var current = first.cell;
                if (!closed.Add(current)) continue;
                if (current == exit)
                {
                    for (var step = exit; step != start; step = previous[step]) path.Push(step);
                    return;
                }
                for (int x = -1; x <= 1; x++)
                for (int y = -1; y <= 1; y++)
                {
                    var next = current + new Vector2Int(x, y);
                    if (!floor.Contains(next) || occupied.Contains(next) || closed.Contains(next) || failedSteps.Contains((current, next))) continue;
                    bool diagonal = x != 0 && y != 0;
                    if (diagonal && (!floor.Contains(current + new Vector2Int(x, 0)) ||
                                     !floor.Contains(current + new Vector2Int(0, y)))) continue;
                    costs.TryGetValue(next, out int risk);
                    int total = best[current] + (diagonal ? 14 : 10) + risk;
                    if (best.TryGetValue(next, out int old) && old <= total) continue;
                    best[next] = total;
                    previous[next] = current;
                    int dx = Mathf.Abs(next.x - exit.x), dy = Mathf.Abs(next.y - exit.y);
                    open.Add((total + 10 * Mathf.Max(dx, dy) + 4 * Mathf.Min(dx, dy), ++order, next));
                }
            }
        }
    }
}
#endif
