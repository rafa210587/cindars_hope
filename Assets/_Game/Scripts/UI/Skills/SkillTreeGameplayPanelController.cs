using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.Player.Progression;
using CindarsHope.Skills;
using CindarsHope.UI.Routing;
using UnityEngine;

namespace CindarsHope.UI.Skills
{
    [DisallowMultipleComponent]
    public sealed class SkillTreeGameplayPanelController : MonoBehaviour
    {
        private static readonly string[] TreeOrder={"melee","ranged","magic","survival","crafting"};
        private static readonly KeyCode[] AssignKeys={KeyCode.R,KeyCode.T,KeyCode.Y,KeyCode.G};
        private static SkillTreeGameplayPanelController _instance;
        private readonly List<SkillTreeDataSO> _trees=new List<SkillTreeDataSO>();
        private SkillTreeLearningView _view;
        private SkillTreeManager _manager;
        private PlayerProgressionManager _progression;
        private SkillUpgradePreview _preview;
        private bool _isOpen,_showSlots,_reviewNeeded;
        private int _treeIndex,_nodeIndex,_seenPoints,_seenLevel;
        private string _variant,_feedback;
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        private SkillTreeDataSO Tree=>_treeIndex>=0 && _treeIndex<_trees.Count?_trees[_treeIndex]:null;
        private SkillNodeDataSO Node=>Tree!=null && _nodeIndex>=0 && _nodeIndex<Tree.Nodes.Count?Tree.Nodes[_nodeIndex]:null;

        public static void Install(Transform owner)
        {
            if(_instance!=null)return;
            var go=new GameObject("SkillTreeGameplayPanelController");go.transform.SetParent(owner);
            _instance=go.AddComponent<SkillTreeGameplayPanelController>();
        }
        private void Awake()
        {
            if(_instance!=null && _instance!=this){Destroy(gameObject);return;}
            _instance=this;if(transform.parent==null) DontDestroyOnLoad(gameObject);
        }
        private void OnEnable()
        {
            GameEventBus.Subscribe<SkillTreeOpenedEvent>(Open);
            GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            LocalizationService.LanguageChanged+=OnLanguageChanged;
        }
        private void OnDisable()
        {
            GameEventBus.Unsubscribe<SkillTreeOpenedEvent>(Open);
            GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            LocalizationService.LanguageChanged-=OnLanguageChanged;
            Close();
        }
        private void OnDestroy()=>_view?.Dispose();

        private void Open(SkillTreeOpenedEvent _)
        {
            if(_isOpen)return;
            _manager=SkillTreeManager.Instance;
            _progression=GameBootstrap.Instance?.PlayerProgressionManager as PlayerProgressionManager;
            var modal=GameBootstrap.Instance?.ModalManager;
            if(_manager==null || _progression==null || modal!=null && !modal.PushModal(ModalType.SkillTree))return;
            _trees.Clear();
            foreach(string id in TreeOrder) if(_manager.TreeIndex.TryGetValue(id,out var tree))_trees.Add(tree);
            _isOpen=true;_showSlots=false;
            _view??=new SkillTreeLearningView(transform,SelectTree,SelectNode,ChooseVariant,Confirm,Back,ToggleSlots,Assign);
            _view.Show();
            _view.Trees(_trees);
            SelectTree(0);
        }

        private void SelectTree(int index)
        {
            if(index<0 || index>=_trees.Count){Refresh();return;}
            _treeIndex=index;
            _view.Nodes(_manager,Tree);
            SelectNode(0);
        }
        private void SelectNode(int index)
        {
            _nodeIndex=index;_variant=Node!=null?_manager.GetChosenVariant(Node.SkillNodeId):null;
            _showSlots=false;_feedback="";Refresh();
        }
        private void ChooseVariant(string variant) { _variant=variant;_feedback="";Refresh(); }
        private void ToggleSlots() { _showSlots=!_showSlots;_feedback="";Draw(); }
        private void Back() { if(_showSlots){_showSlots=false;Draw();}else Close(); }
        private void OnCloseRequested(ModalCloseRequestedEvent evt){if(_isOpen && evt.Targets(ModalType.SkillTree))Back();}
        private void Close()
        {
            if(!_isOpen)return;
            _isOpen=false;_view?.Hide();_preview=null;
            GameBootstrap.Instance?.ModalManager?.TryPopIfCurrent(ModalType.SkillTree);
        }

        private void Update()
        {
            if(!GameplayInputRouter.IsActive && UnityEngine.Input.GetKeyDown(KeyCode.U))
            {if(_isOpen)Close();else Open(default);return;}
            if(!_isOpen || _view.Writing)return;
            if(GameBootstrap.Instance?.ModalManager?.CurrentModal!=ModalType.SkillTree){Close();return;}
            if(!GameplayInputRouter.IsActive && UnityEngine.Input.GetKeyDown(KeyCode.Escape)){Back();return;}
            _view.UpdateLayout();
            if(_progression.UnspentSkillPoints!=_seenPoints || _progression.Level!=_seenLevel)
            {
                _seenPoints=_progression.UnspentSkillPoints;_seenLevel=_progression.Level;_reviewNeeded=true;Draw();
            }
            if(_showSlots)return;
            if(UnityEngine.Input.GetKeyDown(KeyCode.W))SelectNode(Mathf.Max(0,_nodeIndex-1));
            else if(UnityEngine.Input.GetKeyDown(KeyCode.S) && Tree!=null)SelectNode(Mathf.Min(Tree.Nodes.Count-1,_nodeIndex+1));
            else if(UnityEngine.Input.GetKeyDown(KeyCode.A) && _trees.Count>0)SelectTree((_treeIndex+_trees.Count-1)%_trees.Count);
            else if(UnityEngine.Input.GetKeyDown(KeyCode.D) && _trees.Count>0)SelectTree((_treeIndex+1)%_trees.Count);
            else if(UnityEngine.Input.GetKeyDown(KeyCode.E))_view.SubmitFocused();
            else for(int i=0;i<AssignKeys.Length;i++)if(UnityEngine.Input.GetKeyDown(AssignKeys[i]))Assign(i);
        }

        private void Assign(int slot)
        {
            if(Node==null || !_manager.IsNodePurchased(Node.SkillNodeId) || Node.SkillCategory!=SkillCategory.EquippableSkill || string.IsNullOrEmpty(Node.UnlockedSkillActionId))return;
            _feedback=_manager.TryAssignActiveSlot(slot,Node.UnlockedSkillActionId)?
                T("Habilidade equipada no espaço ","Ability assigned to slot ")+(slot+1)+".":T("Este espaço não está disponível.","That slot is unavailable.");
            Draw();
        }

        private void Confirm()
        {
            if(_reviewNeeded || _seenPoints!=_progression.UnspentSkillPoints || _seenLevel!=_progression.Level){Refresh();return;}
            if(_showSlots || _preview==null || !_preview.CanConfirm)return;
            bool purchased=_manager.TryConfirmUpgrade(_preview,_progression.Level,out string reason);
            _feedback=purchased?LocalizationService.Display(Node.DisplayName)+T(" • nível "," • rank ")+_manager.GetRank(Node.SkillNodeId):
                T("As condições mudaram. Revise a prévia.","Conditions changed. Review the preview.");
            Refresh();
        }
        private void OnLanguageChanged()
        {
            if(!_isOpen)return;
            _feedback="";_view.Trees(_trees);_view.Nodes(_manager,Tree);Refresh();
        }
        private void Refresh()
        {
            _reviewNeeded=false;_seenPoints=_progression.UnspentSkillPoints;_seenLevel=_progression.Level;
            _preview=Node!=null?_manager.PreviewUpgrade(Node.SkillNodeId,_progression.Level,_variant):null;
            Draw();
        }
        private void Draw()=>_view.Render(_manager,Tree,Node,_treeIndex,_nodeIndex,_preview,_variant,_feedback,_reviewNeeded,_showSlots);

        internal static bool CanOfferPurchase(SkillNodeDataSO node,bool purchased,bool requirementsMet,bool hasPoints)
            =>node!=null && !node.NotYetExecutable && !purchased && requirementsMet && hasPoints;
    }
}
