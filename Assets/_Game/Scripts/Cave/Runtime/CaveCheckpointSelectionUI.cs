using CindarsHope.Localization;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.Cave.Runtime
{
    [DisallowMultipleComponent]
    public sealed class CaveCheckpointSelectionUI : MonoBehaviour
    {
        [SerializeField] private CaveRunManager _caveRunManager;

        private List<int> _availableCheckpoints = new List<int>();
        private int _selectedIndex = 0;
        private bool _isSelectionActive = false;

        private void OnEnable()
        {
            GameEventBus.Subscribe<CaveCheckpointSelectionRequestedEvent>(OnCheckpointSelectionRequested);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<CaveCheckpointSelectionRequestedEvent>(OnCheckpointSelectionRequested);
            CancelSelection();
        }

        private System.Action<int> _stairs;
        private bool _writing;
        private int _openFrame;
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        public static bool OpenStairs(CaveRunManager run,System.Action<int> travel)
        {
            if(run==null || travel==null)return false;
            var view=run.GetComponent<CaveCheckpointSelectionUI>()??run.gameObject.AddComponent<CaveCheckpointSelectionUI>();
            view._caveRunManager=run;
            return view.Open(travel);
        }
        private void OnCheckpointSelectionRequested(CaveCheckpointSelectionRequestedEvent evt)
        {
            _caveRunManager??=CaveRunManager.Instance;
            if(_caveRunManager!=null)Open(null);
        }
        private bool Open(System.Action<int> stairs)
        {
            var modal=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.ModalManager;
            if(_isSelectionActive || modal==null || !modal.PushModal(CindarsHope.Foundation.ModalType.CaveCheckpoint))return false;
            _stairs=stairs;
            _availableCheckpoints=_caveRunManager.State.UnlockedCheckpoints.Concat(new[]{1}).Distinct()
                .Where(n=>stairs==null || n!=_caveRunManager.CurrentCaveLevel).OrderByDescending(n=>n).ToList();
            _selectedIndex=0;_openFrame=Time.frameCount;_scroll=Vector2.zero;_isSelectionActive=true;
            return true;
        }
        private int Count=>_availableCheckpoints.Count+(_stairs==null?0:2);
        private void Update()
        {
            if(!_isSelectionActive || _writing || Time.frameCount==_openFrame)return;
            var keys = Player.PlayerController.ActiveInstance?.KeyReader ?? Player.InputRouting.UnityLegacyPlayerKeyReader.Instance;
            if(keys.GetKeyDown(KeyCode.Escape)){CancelSelection();return;}
            if(Count==0)return;
            if(keys.GetKeyDown(KeyCode.UpArrow)||keys.GetKeyDown(KeyCode.W))_selectedIndex=(_selectedIndex+Count-1)%Count;
            if(keys.GetKeyDown(KeyCode.DownArrow)||keys.GetKeyDown(KeyCode.S))_selectedIndex=(_selectedIndex+1)%Count;
            if(keys.GetKeyDown(KeyCode.Return)||keys.GetKeyDown(KeyCode.E))ConfirmSelection();
        }
        private Vector2 _scroll;
        private void OnGUI()
        {
            if(!_isSelectionActive || _writing)return;
            var save=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.SaveManager as CindarsHope.Save.SaveManager;
            string context=(save?.IsInTestJourney==true?T("CÓPIA DE TESTE · ","TEST COPY · "):"VAALARA · ")+T("CAVERNA","CAVE");
            FieldDialog.Draw(_stairs!=null?T("Subir um andar","Ascend one floor"):T("Marcos da caverna","Cave checkpoints"),
                context,234+71*Count,ref _scroll,DrawFloors,CancelSelection,true);
        }
        private void DrawFloors()
        {
            int level=_caveRunManager.CurrentCaveLevel;
            int known=_caveRunManager.State.UnlockedCheckpoints.Concat(new[]{1}).Distinct().Count();
            FieldDialog.Note(T($"Andar {level} · {known} marcos descobertos.",$"Floor {level} · {known} checkpoints discovered."));
            GUILayout.Space(9);
            for(int i=0;i<Count;i++)
            {
                int n=_stairs==null?_availableCheckpoints[i]:i<2? -i-1:_availableCheckpoints[i-2];
                string title=n==-1?(level==1?T("Sair para a fazenda","Leave for the farm"):T($"Subir ao andar {level-1}",$"Ascend to floor {level-1}")):
                    n==-2?T("Retornar à superfície","Return to the surface"):T($"Marco · andar {n}",$"Checkpoint · floor {n}");
                string hint=n==-1?T("O estado do andar fica salvo","This floor's state is saved"):n==-2?T("Voltar à fazenda","Return to the farm"):T("Viajar para um marco descoberto","Travel to a discovered checkpoint");
                if(FieldDialog.DetailRow(title,hint,i==_selectedIndex)){_selectedIndex=i;ConfirmSelection();return;}
                GUILayout.Space(5);
            }
            GUILayout.Space(9);
            if(FieldDialog.ActionRow(T("Anotar esta situação","Note this situation")))
                _writing=CindarsHope.UI.Runtime.Screens.VaalaraFieldNotes.OpenCheckpointNote(()=>_writing=false);
        }
        private void ConfirmSelection()
        {
            if(!_isSelectionActive || _selectedIndex<0 || _selectedIndex>=Count)return;
            var travel=_stairs;
            int n=SelectedCheckpoint;
            CancelSelection();
            if(travel!=null)travel(n);else GameEventBus.Publish(new CaveCheckpointSelectedEvent(n));
        }
        private void CancelSelection()
        {
            if(!_isSelectionActive)return;
            _isSelectionActive=false;_writing=false;_stairs=null;_availableCheckpoints.Clear();
            CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.ModalManager?.TryPopIfCurrent(CindarsHope.Foundation.ModalType.CaveCheckpoint);
        }
        public bool IsSelectionActive=>_isSelectionActive;
        public int SelectedCheckpoint=>_selectedIndex>=0 && _selectedIndex<Count?(_stairs==null?_availableCheckpoints[_selectedIndex]:_selectedIndex<2?-1-_selectedIndex:_availableCheckpoints[_selectedIndex-2]):1;
    }
}
