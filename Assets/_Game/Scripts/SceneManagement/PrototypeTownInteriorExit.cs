using System;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Localization;
using CindarsHope.World.Scenes;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.SceneManagement
{
    public sealed class PrototypeTownInteriorExit : MonoBehaviour,IInteractable
    {
        [SerializeField] private string _house,_entry,_exit;
        public string InteractionPrompt=>LocalizationService.Text("Voltar à rua","Return to the street");
        public bool CanInteract(GameObject actor)=>actor!=null && actor.CompareTag("Player");
        public void Configure(string house,string entry,string exit){_house=house;_entry=entry;_exit=exit;}
        public void Interact(GameObject actor)
        {
            if(!CanInteract(actor))return;
            var request=new TownInteriorVisitRequest(Guid.NewGuid().ToString("N"),_house,_entry,_exit,true);
            SceneTransitionRouter.Execute(new SceneTransitionRequest(SceneManager.GetActiveScene().name,request,_house));
        }
    }
}
