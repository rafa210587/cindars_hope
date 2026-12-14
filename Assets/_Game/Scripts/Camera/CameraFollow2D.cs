using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using UnityEngine;

namespace CindarsHope.Camera
{
    [DisallowMultipleComponent]
    public sealed class CameraFollow2D : MonoBehaviour
    {
        [SerializeField] private Transform _target;
        [SerializeField] private float _smoothTime = 0.08f;
        [SerializeField] private Vector3 _offset = new Vector3(0f, 0f, -10f);
        [SerializeField] private bool _clampFarmArt;
        public void UsePrototypeFarmBounds()=>_clampFarmArt=true;
        [SerializeField] private bool _snapOnStart = true;

        // Alinha a posicao final da camera ao grid de pixel do mundo (1/PixelsPerUnit).
        // Sem isto, o SmoothDamp para a camera em coordenadas fracionarias a cada frame e os
        // tiles Point-filtered (grama/calcamento a 128 PPU) tremem/piscam nas bordas ao mover.
        [SerializeField] private bool _pixelSnap = true;
        [SerializeField] private float _pixelsPerUnit = 128f;

        private Vector3 _velocity = Vector3.zero;
        private UnityEngine.Camera _camera;
        private string _townInteriorOperationId;
        private bool _hasTownInteriorBounds;
        private Rect _townInteriorBounds;
        [SerializeField] private bool _usePrototypeTownFrame;
        private float _townZoom=1f;
        private float _interiorOrtho=8f;
        private bool _prototypeHouseFrames;
        public void UsePrototypeHouseFrames()=>_prototypeHouseFrames=true;
        public void UsePrototypeTownFrame()=>_usePrototypeTownFrame=true;

        private void FitTownFrame()
        {
            if(!_usePrototypeTownFrame)return;
            if(_camera==null)_camera=GetComponent<UnityEngine.Camera>();
            if(_camera==null || _camera.targetTexture!=null)return;
            if(_hasTownInteriorBounds && !_prototypeHouseFrames){_camera.rect=new Rect(0,0,1,1);_camera.orthographicSize=_interiorOrtho;return;}
            float width=Screen.width,height=Screen.height;
            if(width<1 || height<1)return;
            bool small=width<660;
            float top=small?51:62,bottom=54;
            if(Application.isMobilePlatform || Input.touchSupported)bottom+=99;
            float stage=Mathf.Max(1,height-top-bottom);
            if(_hasTownInteriorBounds)
            {
                float houseScale=width<600 && stage>width?Mathf.Max(.98f,Mathf.Min(width/460f,stage/620f)):Mathf.Min(width/960f,stage/560f);
                float screenPixels=Mathf.Max(width/1536f,stage/1024f,houseScale*_townZoom);
                _camera.rect=new Rect(0,bottom/height,1,stage/height);
                _camera.orthographicSize=stage/(2*screenPixels*22);
                return;
            }
            float baseline=small && height>width?Mathf.Max(1.08f,Mathf.Min(width/460f,stage/620f)):Mathf.Min(width/960f,stage/560f);
            float wheel=Input.mouseScrollDelta.y;
            if(wheel!=0 && CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.ModalManager?.HasActiveModal!=true)
                _townZoom=Mathf.Clamp(_townZoom+Mathf.Sign(wheel)*.12f,.72f,1.8f);
            float pixels=Mathf.Max(width/1536f,stage/1024f,baseline*1.75f*_townZoom);
            _camera.rect=new Rect(0,bottom/height,1,stage/height);
            _camera.orthographicSize=stage/(2*pixels)*160f/1536f;
        }

        private Vector3 SnapToPixelGrid(Vector3 position)
        {
            if (!_pixelSnap || _pixelsPerUnit <= 0f)
            {
                return position;
            }

            position.x = Mathf.Round(position.x * _pixelsPerUnit) / _pixelsPerUnit;
            position.y = Mathf.Round(position.y * _pixelsPerUnit) / _pixelsPerUnit;
            return position;
        }

        private void Start()
        {
            if(_usePrototypeTownFrame){_camera=GetComponent<UnityEngine.Camera>();_interiorOrtho=_camera.orthographicSize;FitTownFrame();}
            if (_snapOnStart && _target != null)
            {
                SnapToTarget();
            }
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<CameraSnapRequestedEvent>(HandleSnapRequested);
            GameEventBus.Subscribe<TownInteriorPlayerLockEvent>(HandleTownInteriorPlayerLock);
            GameEventBus.Subscribe<TownInteriorCameraBoundsChangedEvent>(HandleTownInteriorCameraBoundsChanged);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<CameraSnapRequestedEvent>(HandleSnapRequested);
            GameEventBus.Unsubscribe<TownInteriorPlayerLockEvent>(HandleTownInteriorPlayerLock);
            GameEventBus.Unsubscribe<TownInteriorCameraBoundsChangedEvent>(HandleTownInteriorCameraBoundsChanged);
        }

        // Corta direto para o jogador no mesmo frame em que ele foi teleportado por uma porta,
        // evitando o pan suave pelo mapa inteiro até o interior (y > +40).
        private void HandleSnapRequested(CameraSnapRequestedEvent _)
        {
            SnapToTarget();
        }

        private void HandleTownInteriorPlayerLock(TownInteriorPlayerLockEvent evt)
        {
            if (evt.Locked && !string.IsNullOrWhiteSpace(evt.OperationId)) _townInteriorOperationId = evt.OperationId;
        }

        private void HandleTownInteriorCameraBoundsChanged(TownInteriorCameraBoundsChangedEvent evt)
        {
            if (string.IsNullOrWhiteSpace(evt.OperationId) || evt.OperationId != _townInteriorOperationId) return;
            if (!evt.HasBounds)
            {
                _hasTownInteriorBounds = false;
                FitTownFrame();
                SnapToTarget();
                return;
            }
            if (!Finite(evt.MinX) || !Finite(evt.MinY) || !Finite(evt.MaxX) || !Finite(evt.MaxY) ||
                evt.MinX > evt.MaxX || evt.MinY > evt.MaxY)
                return;
            _townInteriorBounds = Rect.MinMaxRect(evt.MinX, evt.MinY, evt.MaxX, evt.MaxY);
            _hasTownInteriorBounds = true;
            FitTownFrame();
            SnapToTarget();
        }

        private void LateUpdate()
        {
            FitTownFrame();
            if (_target == null)
            {
                return;
            }

            var targetPosition = FollowPosition();
            var currentPosition = transform.position;
            var newPosition = Vector3.SmoothDamp(currentPosition, targetPosition, ref _velocity, _smoothTime);
            newPosition = SnapToPixelGrid(newPosition);
            newPosition = ClampToTownInteriorBounds(newPosition);
            newPosition.z = _offset.z;
            transform.position = newPosition;
        }

        public void RebindTarget(Transform target)
        {
            _target = target;
        }

        public void SnapToTarget()
        {
            if (_target == null)
            {
                return;
            }

            var targetPosition = FollowPosition();
            targetPosition = SnapToPixelGrid(targetPosition);
            targetPosition = ClampToTownInteriorBounds(targetPosition);
            targetPosition.z = _offset.z;
            transform.position = targetPosition;
            _velocity = Vector3.zero;
        }

        private Vector3 FollowPosition()
        {
            var position = _target.position + _offset;
            if(_clampFarmArt && _camera!=null)
            {
                position.y+=_camera.orthographicSize*.08f;
                if(CindarsHope.Farm.PrototypeFarmSpace.Room(_target.position)==1)
                {
                    var l=CindarsHope.Farm.PrototypeFarmSpace.FromArt(861,319);
                    var r=CindarsHope.Farm.PrototypeFarmSpace.FromArt(1108,133);
                    position.x=ClampAxis(position.x,l.x,r.x,_camera.orthographicSize*_camera.aspect);
                    position.y=ClampAxis(position.y,l.y,r.y,_camera.orthographicSize);
                }
            }
            if(_usePrototypeTownFrame && (!_hasTownInteriorBounds || _prototypeHouseFrames) && _camera!=null)
                position.y+=_camera.orthographicSize*.08f;
            return position;
        }

        private Vector3 ClampToTownInteriorBounds(Vector3 position)
        {
            if (!_hasTownInteriorBounds && !_clampFarmArt && !_usePrototypeTownFrame) return position;
            var bounds=_hasTownInteriorBounds?_townInteriorBounds:_usePrototypeTownFrame?
                Rect.MinMaxRect(-80,-53.312f,80,53.312f):Rect.MinMaxRect(-40,-25,36,25);
            var camera = _camera != null ? _camera : _camera = GetComponent<UnityEngine.Camera>();
            var halfHeight = camera != null && camera.orthographic ? Mathf.Max(0f, camera.orthographicSize) : 0f;
            var halfWidth = camera != null ? halfHeight * Mathf.Max(0f, camera.aspect) : 0f;
            if (_hasTownInteriorBounds && _prototypeHouseFrames && Screen.width<600 && camera!=null && camera.pixelHeight>camera.pixelWidth)
            {
                // O rodapé tátil do protótipo reserva 126 px abaixo da soleira na orientação vertical.
                float extra=126f*halfHeight*2/Mathf.Max(1,camera.pixelHeight)-54f/22;
                bounds.yMin-=extra;
            }
            position.x = ClampAxis(position.x, bounds.xMin, bounds.xMax, halfWidth);
            position.y = ClampAxis(position.y, bounds.yMin, bounds.yMax, halfHeight);
            return position;
        }

        private static float ClampAxis(float value, float min, float max, float halfExtent)
        {
            if (max - min <= halfExtent * 2f) return (min + max) * 0.5f;
            return Mathf.Clamp(value, min + halfExtent, max - halfExtent);
        }

        private static bool Finite(float value) => !float.IsNaN(value) && !float.IsInfinity(value);
    }
}
