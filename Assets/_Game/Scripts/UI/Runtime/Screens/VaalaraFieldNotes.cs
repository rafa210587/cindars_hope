using System;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Enemy;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.UI.Calendar;
using CindarsHope.UI.Modal;
using CindarsHope.World.Calendar;
using CindarsHope.World.Events;
using CindarsHope.World.Lunar;
using CindarsHope.World.Weather;
using UnityEngine;

namespace CindarsHope.UI.Runtime.Screens
{
    public sealed class VaalaraFieldNotes : MonoBehaviour
    {
        private BestiaryScreenView _bestiary;
        private CalendarDayDetailScreenView _calendar;
        private Vector2 _scroll;
        private bool _writing;
        private Action _onNotebookClosed;
        private ModalType _returnTo;
        private Vector2 _noteScroll;
        private string _draft="";
        [Serializable] private sealed class Note { public string scene,context,message; public int day; }
        [Serializable] private sealed class Notebook { public List<Note> notes=new List<Note>(); }
        private Notebook _notebook;
        private string _notebookKey="Vaalara.Playtest.Notebook";
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        public static bool OpenBestiary() => Host()?.Open(false)==true;
        public static bool OpenCalendar() => Host()?.Open(true)==true;
        public static bool OpenNotebook() => Host()?.BeginNotes()==true;
        internal static bool OpenFountainNote(Action restore)
        {
            var host=Host();
            if(host==null || GameBootstrap.Instance?.ModalManager?.CurrentModal!=ModalType.AnyaFountain || !host.BeginNotes())return false;
            host._onNotebookClosed=restore;return true;
        }
        internal static bool OpenSkillNote(Action restore)
        {
            var host=Host();
            if(host==null || GameBootstrap.Instance?.ModalManager?.CurrentModal!=ModalType.SkillTree || !host.BeginNotes())return false;
            host._onNotebookClosed=restore;return true;
        }
        internal static bool OpenCheckpointNote(Action restore)
        {
            var host=Host();
            if(host==null || GameBootstrap.Instance?.ModalManager?.CurrentModal!=ModalType.CaveCheckpoint || !host.BeginNotes())return false;
            host._onNotebookClosed=restore;return true;
        }
        internal static bool OpenInventoryNote(Action restore)
        {
            var host=Host();
            if(host==null || GameBootstrap.Instance?.ModalManager?.CurrentModal!=ModalType.Inventory || !host.BeginNotes())return false;
            host._onNotebookClosed=restore;return true;
        }
        internal static bool OpenDialogueNote(Action restore)
        {
            var host=Host();
            if(host==null || GameBootstrap.Instance?.ModalManager?.CurrentModal!=ModalType.Dialogue || !host.BeginNotes())return false;
            host._onNotebookClosed=restore;return true;
        }
        internal static bool OpenRecoveryNote(Action restore)
        {
            var host=Host();
            var parent=GameBootstrap.Instance?.ModalManager?.CurrentModal;
            if(host==null || (parent!=ModalType.Death && parent!=ModalType.CorpseRecovery) || !host.BeginNotes())return false;
            host._onNotebookClosed=restore;return true;
        }
        private static VaalaraFieldNotes Host()
        {
            var boot=GameBootstrap.Instance;
            if(boot==null)return null;
            return boot.GetComponent<VaalaraFieldNotes>()??boot.gameObject.AddComponent<VaalaraFieldNotes>();
        }
        private void Awake()
        {
            _calendar=gameObject.AddComponent<CalendarDayDetailScreenView>();
            _bestiary=gameObject.AddComponent<BestiaryScreenView>();
        }
        private bool Open(bool calendar)
        {
            var boot=GameBootstrap.Instance;
            if(!(boot?.ModalManager is ModalManager modal) || modal.HasActiveModal)return false;
            _scroll=Vector2.zero;
            if(!calendar)
            {
                var knowledge=BestiaryManager.Instance?.Knowledge;
                if(knowledge==null)return false;
                _bestiary.Configure(modal,knowledge);
                _bestiary.SetFieldGuideFilter(BestiaryCodexProjection.CodexFilter.Seen);
                return _bestiary.Open(ModalType.FieldBestiary);
            }
            _calendar.Configure(modal);
            return _calendar.Open(CalendarModel(),ModalType.FieldCalendar);
        }
        private static CalendarDayDetailModel CalendarModel()
        {
            var weather=WorldWeatherService.Instance;
            int day=GameBootstrap.Instance?.TimeManager?.CurrentDay??1;
            return CalendarDayDetailProjectionBuilder.Build(new GameDate(day),
                weather!=null?weather.CurrentWeather:WorldWeatherService.ResolveWeatherForDay(day),
                weather!=null?weather.TomorrowWeather:WorldWeatherService.ResolveWeatherForDay(day+1),true,null);
        }
        private void Close()
        {
            if(_writing){EndNotes();return;}
            if(_calendar.IsOpen)_calendar.Close(ModalType.FieldCalendar);
            if(_bestiary.IsOpen)_bestiary.Close(ModalType.FieldBestiary);
        }
        private void OnDisable(){if(_writing)EndNotes();if(_calendar!=null && _bestiary!=null)Close();}
        private void Update(){if(Input.GetKeyDown(KeyCode.Escape))Close();}
        private void OnGUI()
        {
            var tag=SceneLabel(UnityEngine.SceneManagement.SceneManager.GetActiveScene().name);
            if(_writing)
            {
                FieldNotesDialog.Draw(T("Anotações","Notes"),ref _noteScroll,DrawNotebook,EndNotes,
                    Mathf.Min(600,395+50*(_notebook?.notes.Count??0)),tag,_returnTo!=ModalType.None);
                return;
            }
            if(_calendar.IsOpen)
                FieldNotesDialog.Draw(T("Calendário","Calendar"),ref _scroll,DrawCalendar,Close,395,tag);
            if(_bestiary.IsOpen)
                FieldNotesDialog.Draw(T("Bestiário","Bestiary"),ref _scroll,DrawBestiary,Close,
                    _bestiary.Model.IsEmpty?284:545,tag);
        }
        internal static string SceneLabel(string scene)=>scene==SceneNames.Farm?T("Fazenda","Farm"):scene==SceneNames.Town?"Cindar’s Hope":scene==SceneNames.CaveRuntime?T("Caverna","Cave"):T("Interior","Interior");
        private bool BeginNotes()
        {
            var modal=GameBootstrap.Instance?.ModalManager;
            if(modal==null||_writing)return false;
            _returnTo=modal.CurrentModal;
            if(_returnTo==ModalType.None){if(!modal.PushModal(ModalType.FieldNotebook))return false;}
            else if(_returnTo!=ModalType.Inventory && _returnTo!=ModalType.FieldCalendar && _returnTo!=ModalType.FieldBestiary && _returnTo!=ModalType.Death && _returnTo!=ModalType.CorpseRecovery && _returnTo!=ModalType.AnyaFountain && _returnTo!=ModalType.Dialogue && _returnTo!=ModalType.CaveCheckpoint && _returnTo!=ModalType.SkillTree)return false;
            if(_notebook==null)
            {
                var raw=PlayerPrefs.GetString(_notebookKey,"");
                try{_notebook=string.IsNullOrEmpty(raw)?new Notebook():JsonUtility.FromJson<Notebook>(raw);}
                catch(ArgumentException){_notebook=new Notebook();}
                if(_notebook==null)_notebook=new Notebook();
                _notebook.notes??=new List<Note>();
            }
            _draft="";_noteScroll=Vector2.zero;_writing=true;return true;
        }
        private void EndNotes()
        {
            if(!_writing)return;
            if(_returnTo==ModalType.None)GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.FieldNotebook,out _);
            _writing=false;_returnTo=ModalType.None;
            var restore=_onNotebookClosed;_onNotebookClosed=null;restore?.Invoke();
        }
        private static string ContextLabel(string context)=>context=="inventory"?T("Inventário","Inventory"):context=="skills"?T("Habilidades","Skills"):context=="checkpoint"?T("Marcos da caverna","Cave checkpoints"):context=="dialogue"?T("Moradores","Residents"):context=="fountain"?T("Fonte de Anya","Anya’s spring"):context=="recovery"?T("Recuperação","Recovery"):context=="calendar"?T("Calendário","Calendar"):context=="bestiary"?T("Bestiário","Bestiary"):T("Mundo","World");
        private string NoteContext=>_returnTo==ModalType.Inventory?"inventory":_returnTo==ModalType.SkillTree?"skills":_returnTo==ModalType.CaveCheckpoint?"checkpoint":_returnTo==ModalType.Dialogue?"dialogue":_returnTo==ModalType.FieldCalendar?"calendar":_returnTo==ModalType.FieldBestiary?"bestiary":(_returnTo==ModalType.Death || _returnTo==ModalType.CorpseRecovery)?"recovery":_returnTo==ModalType.AnyaFountain?"fountain":"world";
        private void DrawNotebook()
        {
            string context=NoteContext;
            string scene=UnityEngine.SceneManagement.SceneManager.GetActiveScene().name;
            FieldNotesDialog.Line(T("Observação para ","Observation for ")+SceneLabel(scene)+" · "+ContextLabel(context));
            _draft=FieldNotesDialog.Write(_draft);
            if(FieldNotesDialog.Action(T("Guardar anotação","Save note")))SaveDraft();
            if(_notebook.notes.Count==0)FieldNotesDialog.Line(T("Suas observações de playtest aparecem aqui.","Your playtest notes appear here."));
            foreach(var note in _notebook.notes)
            {
                FieldNotesDialog.Line(SceneLabel(note.scene)+" · "+ContextLabel(note.context)+" · "+T("Dia ","Day ")+note.day);
                FieldNotesDialog.Literal(note.message);
            }
        }
        private void SaveDraft()
        {
            if(!_writing || string.IsNullOrWhiteSpace(_draft))return;
            var note=new Note
            {
                scene=UnityEngine.SceneManagement.SceneManager.GetActiveScene().name,
                context=NoteContext,
                message=_draft.Trim(),
                day=GameBootstrap.Instance?.TimeManager?.CurrentDay??1
            };
            _notebook.notes.Insert(0,note);
            PlayerPrefs.SetString(_notebookKey,JsonUtility.ToJson(_notebook));
            PlayerPrefs.Save();
            _draft="";
        }
        private void DrawCalendar()
        {
            var m=_calendar.Model;
            FieldNotesDialog.Line(T("Ano ","Year ")+m.Year+" · "+LocalizationService.Display(m.SeasonName)+" "+m.DayOfSeason+" · "+T("Dia da semana ","Day of the week ")+m.DayOfWeek);
            string moon=CalendarDisplayNames.LunarPhaseName(new LunarCycle(m.AbsoluteDay).CurrentPhase);
            FieldNotesDialog.Line(LocalizationService.Display(moon)+" · "+LocalizationService.Display(m.CurrentWeather)+
                (m.HasForecast?T(" · Amanhã: "," · Tomorrow: ")+LocalizationService.Display(m.ForecastWeather):""));
            var peak=WorldEventDefinitions.LunarPeaks.FirstOrDefault(p=>p.DayInSeason==m.DayOfSeason);
            FieldNotesDialog.Line(peak==null?"Alihana · Senya · Nyx":LocalizationService.Display(peak.DisplayName));
            int annualDay=(m.AbsoluteDay-1)%GameDate.DaysPerYear+1;
            var calendar=WorldEventDefinitions.Festivals;
            var next=calendar.FirstOrDefault(f=>(int)f.Season*GameDate.DaysPerSeason+f.DayInSeason>=annualDay)??calendar[0];
            bool today=(int)next.Season*GameDate.DaysPerSeason+next.DayInSeason==annualDay;
            FieldNotesDialog.Line((today?"":T("Próxima festa · ","Next festival · "))+LocalizationService.Display(next.DisplayName));
            foreach(var line in m.KnownEventsText)FieldNotesDialog.Line(line);
            foreach(var birthday in m.Birthdays)FieldNotesDialog.Line(T("Aniversário · ","Birthday · ")+birthday.DisplayName);
            foreach(var festival in m.Festivals.Where(f=>!f.IsHidden||f.IsDiscovered))FieldNotesDialog.Line(festival.DisplayName);
            GUILayout.Space(7);
            if(FieldNotesDialog.Action(T("Aguardar 1 hora","Wait 1 hour")+"\n"+T("O horário altera o atendimento da cidade.","Town services change with the time of day.")))
            {
                CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.CalendarWaitHourRequestedEvent());
                _calendar.Refresh(CalendarModel());
            }
            if(FieldNotesDialog.Action(T("Anotar esta situação","Note this situation")))BeginNotes();
        }
        private void DrawBestiary()
        {
            var model=_bestiary.Model;
            var active=_bestiary.ActiveFicha;
            int victories=BestiaryManager.Instance.GetAllEntries().Sum(entry=>entry.KillCount);
            FieldNotesDialog.Line(model.SeenCount+T(" espécies encontradas · "," species encountered · ")+victories+T(" vitórias"," victories"));
            if(active!=null)
            {
                FieldNotesDialog.Section(active.DisplayName);
                FieldNotesDialog.Line(active.IdentityLine);
                FieldNotesDialog.Line(T("Comportamento · ","Behavior · ")+LocalizationService.Display(active.BehaviorLine));
                FieldNotesDialog.Line(T("Fraqueza · ","Weakness · ")+LocalizationService.Display(active.VulnerabilityLine));
                FieldNotesDialog.Line(T("Resistência · ","Resistance · ")+LocalizationService.Display(active.ResistanceLine));
                FieldNotesDialog.Line(T("Espólios · ","Loot · ")+LocalizationService.Display(active.DropsLine));
                FieldNotesDialog.Line(active.DefeatCountLine);
                if(active.IsDocumented)FieldNotesDialog.Line(active.NarrationText);
                FieldNotesDialog.Line(active.DocumentedBonusLine);
            }
            bool known=_bestiary.Filter==BestiaryCodexProjection.CodexFilter.Seen;
            if(FieldNotesDialog.Action(known?T("Ver catálogo completo","View full catalogue"):T("Ver descobertos","View discovered")))
            {
                _bestiary.SetFieldGuideFilter(known?BestiaryCodexProjection.CodexFilter.All:BestiaryCodexProjection.CodexFilter.Seen);
                _scroll=Vector2.zero;
            }
            if(victories>0&&_bestiary.Filter==BestiaryCodexProjection.CodexFilter.All&&FieldNotesDialog.Action(T("Ver derrotadas","View defeated")))
            {
                _bestiary.SetFieldGuideFilter(BestiaryCodexProjection.CodexFilter.Defeated);
                _scroll=Vector2.zero;
            }
            foreach(var group in model.Groups)
            {
                FieldNotesDialog.Section(LocalizationService.Display(group.Header));
                foreach(var entry in group.Entries)
                    if(FieldNotesDialog.Action(LocalizationService.Display(entry.DisplayName))){_bestiary.SelectEntry(entry.EnemyId);_scroll=Vector2.zero;}
            }
            if(FieldNotesDialog.Action(T("Anotar esta situação","Note this situation")))BeginNotes();
        }
    }
}
