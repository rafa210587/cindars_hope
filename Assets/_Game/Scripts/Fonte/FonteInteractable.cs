using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Localization;
using CindarsHope.MainProgression;
using CindarsHope.MainProgression.Runtime;
using CindarsHope.Player;
using CindarsHope.Player.Progression;
using CindarsHope.Skills;
using CindarsHope.UI;
using CindarsHope.UI.Runtime.Screens;
using CindarsHope.World.Altars;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.Fonte
{
    [DisallowMultipleComponent]
    public class FonteInteractable : MonoBehaviour, IInteractable
    {
        private static FonteInteractable _openMenu;
        private readonly FinalChoiceRuntimeAdapter _endings=new FinalChoiceRuntimeAdapter();
        private IModalRuntime _modal;
        private Vector2 _scroll;
        private FinalChoiceType _pending;
        private bool _respec;
        private bool _writing;
        private int _openFrame;
        private int _notebookClosedFrame=-1;
        private static GUIStyle _title,_detail,_blocked,_info;
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        public string InteractionPrompt=>T("Fonte de Anya","Anya’s spring");
        public bool CanInteract(GameObject interactor)=>_openMenu==null || _openMenu==this;

        private void OnEnable()=>GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnCloseRequested);
        private void OnCloseRequested(ModalCloseRequestedEvent evt)
        {
            if(!_writing && Time.frameCount!=_notebookClosedFrame && evt.Targets(ModalType.AnyaFountain))Close();
        }
        private void OnDisable(){GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnCloseRequested);Close();}
        public void Interact(GameObject interactor)
        {
            if(_openMenu==this){Close();return;}
            _modal=GameBootstrap.Instance?.ModalManager;
            if(_openMenu!=null || _modal==null || !_modal.PushModal(ModalType.AnyaFountain))return;
            _openMenu=this;_scroll=Vector2.zero;_pending=FinalChoiceType.None;_respec=false;
            _openFrame=Time.frameCount;
            FonteRuntimeService.Instance?.ResumeFinalQuestion();
        }
        private void Update()
        {
            if(_openMenu!=this || _writing || _respec || _modal.CurrentModal!=ModalType.AnyaFountain ||
               Time.frameCount==_openFrame || Time.frameCount==_notebookClosedFrame)return;
            var f=FonteRuntimeService.Instance;
            if(f==null)return;
            var keys=PlayerController.ActiveInstance?.KeyReader ?? Player.InputRouting.UnityLegacyPlayerKeyReader.Instance;
            if(keys.GetKeyDown(KeyCode.Return))
            {
                if(_pending!=FinalChoiceType.None)ConfirmChoice(f);
                else if(!f.BranchDone && f.Branch!=IthryndorBranch.None)MeetGuardian(f);
                return;
            }
            if(f.Progression.FinalChoiceState!=FinalChoiceStatus.Available)return;
            var choice=keys.GetKeyDown(KeyCode.Alpha1)?FinalChoiceType.Protect:
                keys.GetKeyDown(KeyCode.Alpha2)?FinalChoiceType.Seal:
                keys.GetKeyDown(KeyCode.Alpha3)?FinalChoiceType.Use:FinalChoiceType.None;
            if(choice!=FinalChoiceType.None && _endings.Preview(f.Progression,f.Section,choice,f.CurrentDay).Success)
            {_pending=choice;_scroll=Vector2.zero;}
        }

        private void ConfirmChoice(FonteRuntimeService f)
        {
            var result=_endings.Apply(f.Progression,f.Section,_pending,f.CurrentDay);
            _pending=FinalChoiceType.None;
            if(!result.Success)Notice(T("Escolha indisponível.","Choice unavailable."));
        }

        private void MeetGuardian(FonteRuntimeService f)
        {
            if(!f.MeetIthryndor())return;
            if(f.Branch==IthryndorBranch.AllyNoFight)Notice(T("Ithryndor aceitou a aliança.","Ithryndor accepted the alliance."));
            else Close();
        }
        private void Close()
        {
            if(_openMenu!=this)return;
            _openMenu=null;_modal?.TryPopIfCurrent(ModalType.AnyaFountain);_modal=null;
        }
        private void OnGUI()
        {
            if(_openMenu!=this || _writing || _modal.CurrentModal!=ModalType.AnyaFountain)return;
            var region=gameObject.scene.name=="TownScene"?T("CIDADE","TOWN"):T("FAZENDA","FARM");
            FieldDialog.Draw(InteractionPrompt,region,850,ref _scroll,DrawMenu,Close,true);
        }

        private static GUIStyle Style(int size,Color color)
        {
            var style=new GUIStyle{font=VaalaraType.Body,fontSize=size,wordWrap=true,alignment=TextAnchor.MiddleLeft};
            style.normal.textColor=color;return style;
        }
        private static void Line(string text)
        {
            _info??=Style(15,new Color32(210,216,200,255));
            GUILayout.Label(text,_info,GUILayout.MinHeight(21));GUILayout.Space(9);
        }
        private static bool Row(string label,string detail,string reason=null)
        {
            _title??=Style(16,new Color32(238,231,214,255));
            _detail??=Style(12,new Color32(184,195,177,255));
            _blocked??=Style(12,new Color32(227,195,153,255));
            var rect=GUILayoutUtility.GetRect(0,64,GUILayout.ExpandWidth(true));
            var old=GUI.color;if(reason!=null)GUI.color=new Color(1,1,1,.68f);
            VaalaraChrome.DrawButton(rect);
            GUI.Label(new Rect(rect.x+15,rect.y+7,rect.width-30,25),label,_title);
            GUI.Label(new Rect(rect.x+15,rect.y+31,rect.width-30,26),reason??detail,reason!=null?_blocked:_detail);
            GUI.color=old;GUILayout.Space(7);
            return reason==null && GUI.Button(rect,new GUIContent("",label),GUIStyle.none);
        }

        private static string Fragment(MainFragmentType f)=>f switch{
            MainFragmentType.Water=>T("Água","Water"),MainFragmentType.Memory=>T("Memória","Memory"),
            MainFragmentType.Life=>T("Vida","Life"),_=>T("Esperança","Hope")};
        private static string Choice(FinalChoiceType f)=>f switch{
            FinalChoiceType.Protect=>T("Proteger","Protect"),FinalChoiceType.Seal=>T("Selar","Seal"),_=>T("Usar","Use")};
        private static void Notice(string text)=>GameEventBus.Publish(new PlayerActionFeedbackEvent(text));

        private void DrawMenu()
        {
            var f=FonteRuntimeService.Instance;if(f==null){Line(T("A Fonte permanece silenciosa.","The Fountain is silent."));return;}
            var p=f.Progression;
            var held=p.FragmentStates.Where(s=>s.AcquisitionState==FragmentAcquisitionState.Recovered||s.AcquisitionState==FragmentAcquisitionState.BroughtToFonte).ToArray();
            string known=string.Join(" / ",p.FragmentStates.Where(s=>s.IsIntegrated()).Select(s=>Fragment(s.FragmentType)));
            Line(T("Ato ","Act ")+Mathf.Max(1,(int)p.CurrentAct)+" · "+(known.Length==0?T("Fonte adormecida","Dormant spring"):known));
            Line(T("Fragmentos guardados: ","Carried fragments: ")+(held.Length==0?T("nenhum","none"):string.Join(", ",held.Select(s=>Fragment(s.FragmentType)))));
            GUILayout.Space(6);
            foreach(var s in held)
            {
                var previous=(MainFragmentType)((int)s.FragmentType-1);
                string reason=s.FragmentType!=MainFragmentType.Water&&!p.IsFragmentIntegrated(previous)?T("Integre primeiro ","First integrate ")+Fragment(previous):null;
                if(Row(T("Integrar Fragmento da ","Integrate the Fragment of ")+Fragment(s.FragmentType),T("Desperta uma função da Fonte","Awakens a function of the Fountain"),reason))
                    f.IntegrateFragment(s.FragmentType);
            }
            if(_respec && Row(T("Confirmar redistribuição","Confirm redistribution"),T("Reembolsa as patentes aprendidas","Refunds learned ranks")))
            {
                var b=GameBootstrap.Instance;
                if(b?.PlayerManager is PlayerManager wallet && b.PlayerProgressionManager is PlayerProgressionManager level && SkillTreeManager.Instance!=null)
                {
                    int gold=wallet.CurrentGold;
                    if(SkillTreeManager.Instance.TryRespec(ref gold,level.Level,wallet.SetGold))Notice(T("Pontos reembolsados.","Points refunded."));
                }
                _respec=false;
            }
            if(_pending!=FinalChoiceType.None && Row("[Enter] "+T("Confirmar · ","Confirm · ")+Choice(_pending),T("A escolha persiste nesta campanha","This decision persists in this campaign")))
                ConfirmChoice(f);
            var water=f.Section.LivingWater;
            string unavailable=!water.Unlocked?T("Requer o Fragmento da Água","Requires Water Fragment"):
                f.LastGrantDay==f.CurrentDay||water.CurrentCharges<=0?T("Retorne amanhã","Return tomorrow"):null;
            if(Row(T("Beber água viva","Drink living water"),T("Restaura vida, vigor e mana","Restores health, stamina, and mana"),unavailable))
                f.TryDrinkLivingWater();
            if(Row(T("Encher frasco de água viva","Bottle living water"),T("Adicionar à mochila · consome a carga da Fonte","Add to backpack · consumes a Fountain charge"),unavailable))
                if(!f.TryCollectLivingWater().Success)Notice(T("Sem espaço na mochila.","No space in the backpack."));
            if(water.Unlocked && Row(T("Purificação menor","Minor purification"),T("Recupera a barreira até 8 pontos","Restores the barrier up to 8 points")))Bless(8,false);
            if(p.IsFragmentIntegrated(MainFragmentType.Life) && Row(T("Purificação avançada","Advanced purification"),T("Restaura toda a vida e recupera a barreira até 30 pontos","Restores all health and up to 30 barrier points")))Bless(30,true);
            int cost=SkillTreeManager.Instance?.GetRespecCost()??0;
            string respecBlock=!f.Section.Respec.Unlocked?T("Requer o Fragmento da Memória","Requires Memory Fragment"):
                GameBootstrap.Instance?.PlayerManager is PlayerManager pm&&pm.CurrentGold<cost?T("Ouro insuficiente","Not enough gold"):null;
            if(Row(T("Redistribuir pontos","Redistribute points"),cost==0?T("Primeira redistribuição gratuita","First redistribution is free"):cost+T(" moedas"," coins"),respecBlock)){_respec=true;_scroll=Vector2.zero;}
            if(GameBootstrap.Instance?.CorpseRecoveryManager is Player.Death.CorpseRecoveryManager recovery && recovery.HasActiveCorpse &&
                GameBootstrap.Instance.PlayerManager is PlayerManager living && living.CurrentHP>0)
            {
                int fee=f.RecoveryFee(recovery.ActiveCorpse);
                if(Row(T("Pedir recuperação a Anya","Ask Anya to recover belongings"),fee+T(" moedas, descontáveis dos pertences recuperados"," coins, payable from recovered belongings"),
                    (long)living.CurrentGold+recovery.ActiveCorpse.GoldAmount<fee?T("Ouro insuficiente","Not enough gold"):null))
                    Notice(f.RecoverBelongings()?T("Pertences recuperados.","Belongings recovered."):T("Confira o espaço na mochila.","Check the space in your backpack."));
            }
            if(p.FinalChoiceState!=FinalChoiceStatus.Resolved)
            {
                Ending(f,FinalChoiceType.Protect,T("A Fonte fica sob guarda. A memória da cidade é preservada. Ithryndor desperta como aliado.","The Fountain is guarded. The town’s memory is preserved. Ithryndor awakens as an ally."));
                Ending(f,FinalChoiceType.Seal,T("O selo contém a corrupção. A cidade perde parte da memória; Ithryndor exige um duelo cerimonial.","The seal contains the corruption. The town loses part of its memory and Ithryndor demands a ceremonial duel."));
                Ending(f,FinalChoiceType.Use,T("A tecnologia bromeciana permite explorar novas áreas. A corrupção pode retornar. Ithryndor desafia você em quatro fases.","Bromecian technology opens new areas. Corruption may return. Ithryndor challenges you in four stages."));
            }
            else DrawEpilogue(f);
            if((_pending!=FinalChoiceType.None||_respec) && Row(T("Voltar sem confirmar","Back without confirming"),"")){_respec=false;_pending=FinalChoiceType.None;}
            GUILayout.Space(7);
            var ctx=GodMarkRuntime.Context;
            Prayer(GodMarkCatalog.ThandraNiche,T("Orar · Nicho da Colheita","Pray · Harvest Niche"),T("Ofereça uma colheita à Thandra","Offer a crop to Thandra"),
                ctx?.HasCropOffering==true?null:T("Requer uma unidade de uma colheita.","Requires one harvested crop."));
            Prayer(GodMarkCatalog.AlihanaMirror,T("Orar · Espelho de Alihana","Pray · Alihana’s Mirror"),T("Alihana · Reflexo da lua","Alihana · Moon reflection"),
                ctx?.IsAlihanaLunarPeak==true?null:T("Volte na noite do dia 7 da estação.","Return on the night of day 7 of the season."));
            if(Row(T("Recordar · As Três Águas","Remember · The Three Waters"),T("Anya · Memória dos guardiões","Anya · Memory of the guardians")))
            {GodMarkRuntime.Pray(GodMarkCatalog.AnyaWaters);Notice(T("As Três Águas guardam a memória de Anya. Você permanece um instante em silêncio.","The Three Waters guard Anya’s memory. You stand in silence for a moment."));}
            GUILayout.Space(11);
            if(FieldDialog.ActionRow(T("Anotar esta situação","Note this situation")))OpenNotes();
        }

        private void DrawEpilogue(FonteRuntimeService fountain)
        {
            var branch=fountain.Branch;
            if(branch==IthryndorBranch.None)return;
            bool ally=branch==IthryndorBranch.AllyNoFight, seal=branch==IthryndorBranch.CeremonialPartial;
            string meeting=ally?T("Propor uma aliança ao guardião.","Offer the guardian an alliance."):
                seal?T("Duelo cerimonial no andar 101.","Ceremonial duel on floor 101."):
                T("Confrontar as quatro fases do guardião no andar 101.","Face the guardian’s four phases on floor 101.");
            if(!fountain.BranchDone && Row("[Enter] "+T("Encontrar Ithryndor","Meet Ithryndor"),meeting))
                MeetGuardian(fountain);
            string action=ally?T("Zelar pela nascente","Tend the spring"):seal?T("Reforçar o selo","Reinforce the seal"):
                T("Explorar o filão bromeciano","Mine the Bromecian vein");
            string result=ally?T("Recuperar toda a mana e colher água viva.","Refill mana and collect living water."):
                seal?T("+30 de barreira e neutraliza a próxima armadilha ativa.","Gain 30 barrier and neutralize the next active trap."):
                T("Extrair uma liga bromeciana. Corrupção","Extract a Bromecian alloy. Corruption")+" "+fountain.Corruption+" → "+((long)fountain.Corruption+1);
            if(Row(action,result,fountain.CanClaimEpilogue?null:T("Retorne amanhã.","Return tomorrow.")))
                Notice(fountain.ClaimEpilogue()?T("Concluído","Complete")+" · "+action:T("Sem espaço na mochila.","No space in your backpack."));
        }

        internal bool OpenNotes()=>_writing=VaalaraFieldNotes.OpenFountainNote(()=>
        {
            _writing=false;_notebookClosedFrame=Time.frameCount;
        });

        private void Ending(FonteRuntimeService f,FinalChoiceType type,string description)
        {
            var preview=_endings.Preview(f.Progression,f.Section,type,f.CurrentDay);
            if(Row($"[{(int)type}] "+Choice(type)+T(" a Fonte"," the Fountain"),description,preview.Success?null:T("Requer Esperança integrada e os três guardiões do andar 101 derrotados","Requires integrated Hope and victory over the three guardians on floor 101")))
            {_pending=type;_scroll=Vector2.zero;}
        }
        private static void Prayer(string id,string label,string detail,string reason)
        {
            if(GodMarkRuntime.Service?.HasPrayedToday(id)==true)reason=T("Você já orou nesta marca hoje.","You have already prayed here today.");
            if(Row(label,detail,reason) && GodMarkRuntime.Pray(id)==GodMarkPrayResult.Granted)Notice(T("Sua oração foi ouvida.","Your prayer was heard."));
        }
        private static void Bless(int points,bool heal)
        {
            var barrier=Combat.Magic.PlayerBarrierState.ActiveInstance;
            if(barrier==null||!barrier.IsActive(Time.time)||barrier.RemainingAbsorb<points)
                Combat.Magic.PlayerBarrierState.Cast(points,float.PositiveInfinity,Time.time,"anya");
            if(heal && GameBootstrap.Instance?.PlayerManager is PlayerManager player)player.RestoreHP(player.MaxHP);
            Notice(T("Purificação concluída.","Purification complete."));
        }
    }
}
