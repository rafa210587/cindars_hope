using CindarsHope.Localization;
using CindarsHope.Interaction;
using UnityEngine;

namespace CindarsHope.World
{
    /// <summary>
    /// Quadro de Evolucoes da Fazenda. Substitui os lotes fable_41 (Norte/Leste/Oeste).
    /// Stub: abre um painel IMGUI listando as evolucoes disponiveis; compras sao deferidas
    /// para a spec futura de progressao/evolucao.
    /// Criado em 2026-06-26 (spec_farm_scene_relayout_v4).
    /// DECISAO: lotes fixos fable_41 removidos; crops de pomar preservados no catalogo.
    /// </summary>
    public class FarmEvolutionBoardInteractable : MonoBehaviour, IInteractable
    {
        private bool _panelOpen = false;

        public string InteractionPrompt => "Consultar Quadro de Evolucoes";

        public bool CanInteract(GameObject interactor)
        {
            return true;
        }

        public void Interact(GameObject interactor)
        {
            _panelOpen = !_panelOpen;
            if (_panelOpen)
            {
                Debug.Log("[FarmEvolutionBoard] Quadro de Evolucoes aberto. Funcionalidade completa aguarda spec de progressao.");
            }
        }

        private Vector2 _scroll;

        private void Update()
        {
            if (_panelOpen && Input.GetKeyDown(KeyCode.Escape)) Close();
        }

        private void Close() => _panelOpen=false;

        private void OnGUI()
        {
            if (!_panelOpen) return;
            CindarsHope.Core.FieldDialog.Draw(LocalizationService.Text("Evoluções da fazenda","Farm improvements"),
                LocalizationService.Text("DORNÉCIA  /  FAZENDA","DORNECIA  /  FARM"),350,ref _scroll,DrawPlans,Close);
        }

        private static void DrawPlans()
        {
            CindarsHope.Core.FieldDialog.Note(LocalizationService.Text("Projetos previstos para a fazenda","Planned farm improvements"));
            GUILayout.Space(12);
            CindarsHope.Core.FieldDialog.Note(LocalizationService.Text("Expansão do bosque","Grove expansion"));
            CindarsHope.Core.FieldDialog.Note(LocalizationService.Text("Segundo celeiro","Second barn"));
            CindarsHope.Core.FieldDialog.Note(LocalizationService.Text("Estufa avançada","Advanced greenhouse"));
            CindarsHope.Core.FieldDialog.Note(LocalizationService.Text("Pomar de maçãs, cerejas, peras e ameixas","Apple, cherry, pear and plum orchard"));
        }
    }
}
