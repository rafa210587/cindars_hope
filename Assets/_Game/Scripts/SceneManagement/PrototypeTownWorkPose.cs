using UnityEngine;

namespace CindarsHope.SceneManagement
{
    public sealed class PrototypeTownWorkPose : MonoBehaviour
    {
        [SerializeField] private SpriteRenderer _body;
        [SerializeField] private Sprite[] _poses;
        [SerializeField] private float _duration;

        public void Configure(SpriteRenderer body,Sprite[] poses,float duration)
        {_body=body;_poses=poses;_duration=duration;}

        private void LateUpdate()
        {
            if(_body==null || !_body.enabled || _poses==null || _poses.Length<2 || _duration<=0)return;
            _body.sprite=_poses[Mathf.Min(_poses.Length-1,(int)(Mathf.Repeat(Time.time,_duration)*_poses.Length/_duration))];
        }
    }
}
