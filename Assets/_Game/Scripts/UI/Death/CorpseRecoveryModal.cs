using CindarsHope.Localization;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player.Death;
using CindarsHope.UI.Modal;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Death
{
    public class CorpseRecoveryModal : ModalBase
    {
        [SerializeField] private Button _recoverButton;
        [SerializeField] private Button _cancelButton;
        [SerializeField] private Text _corpseInfoText;

        private CorpseRecoveryManager _recoveryManager;
        private Corpse _corpse;

        public override ModalType ModalType => ModalType.CorpseRecovery;

        private void OnEnable()
        {
            if (_recoverButton != null)
            {
                _recoverButton.onClick.AddListener(OnRecoverButtonClicked);
            }

            if (_cancelButton != null)
            {
                _cancelButton.onClick.AddListener(OnCancelButtonClicked);
            }
        }

        private void OnDisable()
        {
            if (_recoverButton != null)
            {
                _recoverButton.onClick.RemoveListener(OnRecoverButtonClicked);
            }

            if (_cancelButton != null)
            {
                _cancelButton.onClick.RemoveListener(OnCancelButtonClicked);
            }
        }

        public void Initialize(Corpse corpse, CorpseRecoveryManager recoveryManager)
        {
            _corpse = corpse;
            _recoveryManager = recoveryManager;

            if(transform is RectTransform panel && _corpseInfoText!=null)
            {
                VaalaraActionCard.Fit(panel,665,340,true);
                var header=VaalaraActionCard.Heading(panel,"RecoveryTitle",LocalizationService.Text("Recuperação","Recovery"),30);
                VaalaraActionCard.SetArea(header.rectTransform,0,.75f,1,.97f,22);
                _corpseInfoText.font=VaalaraType.Body;_corpseInfoText.fontSize=17;
                VaalaraActionCard.SetArea(_corpseInfoText.rectTransform,0,.42f,1,.73f,22);
                if(_recoverButton!=null && _cancelButton!=null)
                {
                    VaalaraActionCard.SetArea((RectTransform)_recoverButton.transform,0,.22f,1,.38f,22);
                    VaalaraActionCard.SetArea((RectTransform)_cancelButton.transform,0,.04f,1,.20f,22);
                    VaalaraActionCard.ButtonStyle(_recoverButton);VaalaraActionCard.ButtonStyle(_cancelButton);
                }
            }
            UpdateUI();
        }

        private void UpdateUI()
        {
            if (_corpse == null)
            {
                return;
            }

            var itemCount = _corpse.GetTotalRecoverableItems();
            var goldAmount = _corpse.GoldAmount;

            if (_corpseInfoText != null)
            {
                _corpseInfoText.text = LocalizationService.Display($"Gold: {goldAmount}\nItems: {itemCount}");
            }
        }

        private void OnRecoverButtonClicked()
        {
            if (_recoveryManager != null)
            {
                _recoveryManager.RecoverCorpse();
            }

            CloseModal();
        }

        private void OnCancelButtonClicked()
        {
            CloseModal();
        }
    }
}
