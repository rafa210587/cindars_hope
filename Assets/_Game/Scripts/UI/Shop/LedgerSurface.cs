using System.Collections.Generic;
using System.Globalization;
using CindarsHope.Localization;
using CindarsHope.City.Services;
using UnityEngine;
using UnityEngine.UI;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;

namespace CindarsHope.UI.Shop
{
    // Border and edge treatments used by the market, storage and crafting documents.
    internal static class LedgerSurface
    {
        private static readonly Dictionary<string,Sprite> Art = new Dictionary<string,Sprite>();
        internal static Sprite Illustration(string id)
        {
            if (string.IsNullOrEmpty(id)) return null;
            if (Art.TryGetValue(id,out var sprite)) return sprite;
            var texture=Resources.Load<Texture2D>("MarketLedger/"+id);
            if (texture!=null)
                sprite=Sprite.Create(texture,new Rect(0,0,texture.width,texture.height),new Vector2(.5f,.5f),100,0,SpriteMeshType.FullRect);
            Art[id]=sprite;
            return sprite;
        }

        internal static string Number(int value)=>value.ToString("N0",LocalizationService.IsEnglish?CultureInfo.InvariantCulture:CultureInfo.GetCultureInfo("pt-BR"));
        internal static string Coins(int value)=>Number(value)+LocalizationService.Text(value==1?" moeda":" moedas",value==1?" coin":" coins");

        internal static string Wallet(int value,Canvas canvas)
        {
            float scale=canvas!=null?canvas.rootCanvas.scaleFactor:1;
            int small=Mathf.RoundToInt(10/Mathf.Max(.01f,scale));
            return "<size="+small+"><b>"+LocalizationService.Text("SEU OURO","YOUR GOLD")+"</b></size>\n"+Number(value);
        }

        internal static string Schedule(string npc)
        {
            if(string.IsNullOrEmpty(npc))return "";
            int opening=-1,closing=-1;
            bool previous=TownShopDoorHoursPolicy.TownShopDoorHours.IsOpen(npc,23,out _);
            for(int hour=0;hour<24;hour++)
            {
                bool open=TownShopDoorHoursPolicy.TownShopDoorHours.IsOpen(npc,hour,out _);
                if(open&&!previous)opening=hour;
                if(!open&&previous)closing=hour;
                previous=open;
            }
            if(opening<0||closing<0) return LocalizationService.Text("COMÉRCIO DE CINDAR’S HOPE","CINDAR’S HOPE MARKET");
            var clock=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.GameTimeManager;
            string availability=clock==null?LocalizationService.Text("ATENDIMENTO","SHOP HOURS"):
                TownShopDoorHoursPolicy.TownShopDoorHours.IsOpen(npc,clock.CurrentHourOfDay,out _)
                    ? LocalizationService.Text("ABERTO","OPEN") : LocalizationService.Text("FECHADO","CLOSED");
            return availability+" · "+opening.ToString("00")+"H–"+closing.ToString("00")+"H";
        }

        internal static void Border(Image panel, Color border, Color? top=null, float weight=1)
        {
            void Edge(string name,Vector2 min,Vector2 max,Vector2 pivot,Vector2 size, Color color)
            {
                var edge=MakePlate(panel.transform,name,color).rectTransform;
                edge.anchorMin=min; edge.anchorMax=max; edge.pivot=pivot;
                edge.sizeDelta=size; edge.anchoredPosition=Vector2.zero;
            }
            Edge("TopRule",Vector2.up,Vector2.one,Vector2.up,new Vector2(0,weight),top??border);
            Edge("BottomRule",Vector2.zero,Vector2.right,Vector2.zero,new Vector2(0,1),border);
            Edge("LeftRule",Vector2.zero,Vector2.up,Vector2.zero,new Vector2(1,0),border);
            Edge("RightRule",Vector2.right,Vector2.one,Vector2.right,new Vector2(1,0),border);
        }

        internal static Image Document(Transform parent,string name,Color fill,Color border,Color? top=null,float weight=1)
        {
            var image=MakePlate(parent,name,fill);
            Border(image,border,top,weight);
            return image;
        }
    }
}
