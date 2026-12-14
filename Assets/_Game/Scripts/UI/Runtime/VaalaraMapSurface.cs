using System;
using UnityEngine;
using UnityEngine.EventSystems;

namespace CindarsHope.UI.Runtime
{
    public sealed class VaalaraMapSurface : MonoBehaviour, IPointerClickHandler
    {
        internal Action<Vector2> SelectPoint;
        public void OnPointerClick(PointerEventData e)
        {
            if (e.button != PointerEventData.InputButton.Left) return;
            var rect=(RectTransform)transform;
            if (RectTransformUtility.ScreenPointToLocalPointInRectangle(rect,e.position,e.pressEventCamera,out var point))
                SelectPoint?.Invoke(Rect.PointToNormalized(rect.rect,point));
        }
    }
}
