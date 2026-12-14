using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.Camera
{
    /// <summary>
    /// Reads CameraScaleConfigSO and adjusts Camera.orthographicSize per scene context.
    /// Attach alongside CameraFollow2D on the main camera.
    /// </summary>
    [RequireComponent(typeof(UnityEngine.Camera))]
    [DisallowMultipleComponent]
    public sealed class CameraScaleController : MonoBehaviour
    {
        [SerializeField] private CameraScaleConfigSO _config;
        [SerializeField] private bool _prototypeFarm;
        [SerializeField] private Transform _farmPlayer;
        private Vector2Int _viewport;
        private int _farmRoom;
        private float _farmZoom=1f;
        public void UsePrototypeFarmFraming(Transform player){_prototypeFarm=true;_farmPlayer=player;}

        private UnityEngine.Camera _camera;
        private float _targetSize;
        private float _currentVelocity;

        private void Awake()
        {
            _camera = GetComponent<UnityEngine.Camera>();
        }

        private void Start()
        {
            if(_prototypeFarm){ApplyFarmFraming();return;}
            if (_config == null)
            {
                return;
            }

            _targetSize = ResolveTargetSize(SceneManager.GetActiveScene().name);
            _camera.orthographicSize = _targetSize;
        }

        private void Update()
        {
            if(_prototypeFarm){ApplyFarmFraming();return;}
            if (_config == null || _camera == null)
            {
                return;
            }

            if (Mathf.Approximately(_camera.orthographicSize, _targetSize))
            {
                return;
            }

            _camera.orthographicSize = Mathf.SmoothDamp(
                _camera.orthographicSize,
                _targetSize,
                ref _currentVelocity,
                _config.SizeTransitionTime
            );
        }

        private void ApplyFarmFraming()
        {
            if(_camera==null)return;
            var size=new Vector2Int(Screen.width,Screen.height);
            int room=_farmPlayer==null?0:CindarsHope.Farm.PrototypeFarmSpace.Room(_farmPlayer.position);
            float wheel=Input.mouseScrollDelta.y;
            bool canZoom=wheel!=0 && CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.ModalManager?.HasActiveModal!=true;
            if((_viewport==size && _farmRoom==room && !canZoom) || size.y<=0)return;
            if(canZoom)_farmZoom=Mathf.Clamp(_farmZoom+Mathf.Sign(wheel)*.12f,.72f,1.8f);
            _viewport=size;
            _farmRoom=room;
            float top=size.x<660?51:62,bottom=54;
            if(Application.isMobilePlatform||Input.touchSupported)bottom+=99;
            float stageHeight=Mathf.Max(1,size.y-top-bottom);
            float scale=2*(room==0?Mathf.Max(1.12f,Mathf.Min(size.x/740f,stageHeight/430f)):
                Mathf.Min(size.x/(room==1?254f:182f),stageHeight/200f));
            // The JS camera works in a 1536×1024 space; the Unity field is 50 world units high.
            _camera.rect=new Rect(0,bottom/size.y,1,stageHeight/size.y);
            _camera.aspect=size.x/stageHeight*(76f/75f);
            _camera.orthographicSize=stageHeight*50f/(2*1024*scale*_farmZoom);
        }

        public void SetContext(CameraContext context)
        {
            if (_config == null)
            {
                return;
            }

            _targetSize = context switch
            {
                CameraContext.Farm => _config.FarmOrthographicSize,
                CameraContext.Town => _config.TownOrthographicSize,
                CameraContext.Cave => _config.CaveOrthographicSize,
                CameraContext.BossArena => _config.BossArenaOrthographicSize,
                _ => _config.DefaultOrthographicSize,
            };

            _targetSize = Mathf.Clamp(_targetSize, _config.MinOrthographicSize, _config.MaxOrthographicSize);
        }

        private float ResolveTargetSize(string sceneName)
        {
            if (sceneName.Contains("Farm"))
            {
                return _config.FarmOrthographicSize;
            }

            if (sceneName.Contains("Town"))
            {
                return _config.TownOrthographicSize;
            }

            if (sceneName.Contains("Cave"))
            {
                return _config.CaveOrthographicSize;
            }

            return _config.DefaultOrthographicSize;
        }
    }

    public enum CameraContext
    {
        Default,
        Farm,
        Town,
        Cave,
        BossArena,
    }
}
