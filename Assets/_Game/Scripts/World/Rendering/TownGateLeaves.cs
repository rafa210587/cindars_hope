using UnityEngine;

namespace CindarsHope.World
{
    // Each frame keeps its own front and back sorting pivots around the crossing.
    public sealed class TownGateLeaves : MonoBehaviour
    {
        [SerializeField] private Transform _traveller;
        private int _shown = -1;

        public void Bind(Transform traveller) => _traveller = traveller;

        private void LateUpdate()
        {
            if (_traveller == null || transform.childCount == 0) return;
            Vector2 displacement = (_traveller.position - transform.position) * (1250f / 160f);
            displacement.x *= 1.25f;
            float progress = Mathf.Clamp01((64f - displacement.magnitude) / 29f);
            int frame = Mathf.RoundToInt(progress * (transform.childCount - 1));
            if (_shown == frame) return;
            for (int i = 0; i < transform.childCount; i++)
                transform.GetChild(i).gameObject.SetActive(i == frame);
            _shown = frame;
        }
    }
}
