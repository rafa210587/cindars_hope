using System;
using System.Collections;
using System.Reflection;
using CindarsHope.Foundation;
using CindarsHope.UI.Title;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.Video;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class VaalaraPlaytestPanelsTests
    {
        [UnityTest]
        public IEnumerator InspectJourneyAndPlayOriginalComparisonAtPause()
        {
            yield return SceneManager.LoadSceneAsync(SceneNames.Farm);
            yield return null;
            var title=CampaignTitleView.Instance;
            Assert.That(title,Is.Not.Null);
            title.OpenJourneysFromGame();
            const BindingFlags fields=BindingFlags.Instance|BindingFlags.NonPublic;
            var panels=typeof(CampaignTitleView).GetField("_tools",fields).GetValue(title);
            Assert.That(panels,Is.Not.Null);
            void Call(string name)=>panels.GetType().GetMethod(name,fields).Invoke(panels,null);
            var capture=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
            try
            {
                if(!string.IsNullOrEmpty(capture))yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"jornadas.png");
                Call("OpenAnimations");
                var movie=title.GetComponent<VideoPlayer>();
                Assert.That(movie,Is.Not.Null);
                float deadline=Time.realtimeSinceStartup+18;
                while((!movie.isPrepared || movie.texture==null || movie.time<.05) && Time.realtimeSinceStartup<deadline)yield return null;
                Assert.That(movie.isPrepared && movie.texture!=null,Is.True,"The packaged comparison must decode to a visible frame.");
                Assert.That(movie.time,Is.GreaterThan(.04),"Comparison playback must advance while the title has the game paused.");
                if(!string.IsNullOrEmpty(capture))
                {
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"comparador.png");
#if UNITY_EDITOR
                    panels.GetType().GetMethod("SelectClip",fields).Invoke(panels,new object[]{13});
                    deadline=Time.realtimeSinceStartup+12;
                    while((!movie.isPrepared || movie.texture==null || movie.time<.05) && Time.realtimeSinceStartup<deadline)yield return null;
                    Assert.That(movie.isPrepared,Is.True);
                    using(new CharacterSheetPlayModeTests.PortraitGameView(412,780))
                    {
                        for(int i=0;i<100 && Screen.width!=412;i++)yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"comparador-retrato.png");
                    }
#endif
                }
                Call("Back");yield return null;
                Assert.That(title.GetComponent<VideoPlayer>(),Is.Null,"Closing the panel must release the native video decoder.");
            }
            finally{Call("Close");title.Close();}
        }
    }
}
