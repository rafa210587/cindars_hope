using System;
using System.Collections.Generic;
using System.Text;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.UI.Shop;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;

namespace CindarsHope.UI
{
    internal sealed class HouseChestView
    {
        private static readonly Color Ink=new Color32(29,42,35,255), Cream=new Color32(244,236,211,255),
            Gold=new Color32(232,194,128,255), Moss=new Color32(51,72,56,255), Deep=new Color32(16,29,24,255);
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        private readonly LedgerMasthead _header;
        private readonly GameObject _root;
        private readonly RectTransform _panel;
        private readonly Text _bagAfter,_chestAfter,_bagTitle,_chestTitle,_bagCount,_chestCount,_receiptTitle,_receipt,_status,_confirmLabel,_closeLabel,_clearLabel;
        private readonly Image _chestArt,_bagSurface,_chestSurface,_reviewSurface;
        private readonly ScrollRect _bagScroll,_chestScroll,_receiptScroll;
        private readonly Button _confirm,_close,_clear;
        private readonly Action<bool,int,int> _select;
        private readonly List<StackRow> _rows=new List<StackRow>();
        private GameObject _focus,_localEventSystem;
        private Vector2 _lastSize;
        private sealed class StackRow
        {
            internal bool FromChest;
            internal int Index,Max,Quantity,Before;
            internal string ItemId,Name;
            internal Image Plate;
            internal Image[] Edges;
            internal Image Icon;
            internal Text Stock,Label,Action,Remaining;
            internal InputField Field;
            internal Button All;
        }

        internal HouseChestView(Transform host,Action<bool,int,int> select,Action confirm,Action clear,Action close)
        {
            _select=select;
            _root=new GameObject("FarmhouseChestCanvas",typeof(RectTransform),typeof(Canvas),typeof(GraphicRaycaster));
            UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(_root,host.gameObject.scene);
            var canvas=_root.GetComponent<Canvas>();
            canvas.renderMode=RenderMode.ScreenSpaceOverlay; canvas.sortingOrder=5100;
            var shade=MakePlate(_root.transform,"Backdrop",new Color32(7,16,13,204));
            shade.raycastTarget=true;
            Place(shade.rectTransform,0,0,1,1);
            _panel=MakePlate(shade.transform,"FarmhouseChest",Ink).rectTransform;
            _header=new LedgerMasthead(_panel,980,"Baú da casa","Farmhouse chest","FAZENDA","FARM",close);
            _bagSurface=LedgerSurface.Document(_panel,"BagLedger",new Color32(30,48,39,255),new Color32(122,121,85,255));
            _chestSurface=LedgerSurface.Document(_panel,"ChestLedger",new Color32(50,46,35,255),new Color32(147,123,77,255));
            _reviewSurface=LedgerSurface.Document(_panel,"TransferLedger",new Color32(30,48,39,255),new Color32(122,121,85,255),new Color32(181,154,96,255),3);
            _chestArt=MakePlate(_panel,"ChestArt",Color.white);
            _chestArt.sprite=host.GetComponentInChildren<SpriteRenderer>(true)?.sprite;
            _chestArt.preserveAspect=true; _chestArt.enabled=_chestArt.sprite!=null;

            _bagTitle=MakeLabel(_panel,"BackpackTitle",17,Gold);_bagTitle.font=CindarsHope.Core.VaalaraType.Heading;
            _chestTitle=MakeLabel(_panel,"ChestTitle",17,Gold);_chestTitle.font=CindarsHope.Core.VaalaraType.Heading;
            _bagCount=MakeLabel(_panel,"BackpackCount",13,Cream);
            _chestCount=MakeLabel(_panel,"ChestCount",13,Cream);
            _bagCount.alignment=_chestCount.alignment=TextAnchor.MiddleRight;
            _receiptTitle=MakeLabel(_panel,"TransferHeading",16,Gold);_receiptTitle.font=CindarsHope.Core.VaalaraType.Heading;
            _receiptScroll=Scroll(_panel,"TransferSummary",false);
            _receipt=MakeLabel(_receiptScroll.content,"AfterTransfer",16,Cream);
            Place(_receipt.rectTransform,0,0,1,1);
            _receipt.alignment=TextAnchor.UpperLeft; _receipt.supportRichText=true;
            _receipt.lineSpacing=1.12f; _receipt.verticalOverflow=VerticalWrapMode.Overflow;
            _bagAfter=MakeLabel(_receiptScroll.content,"BackpackAfter",16,Cream);
            _chestAfter=MakeLabel(_receiptScroll.content,"ChestAfter",16,Cream);
            foreach(var value in new[]{_bagAfter,_chestAfter})
            {
                value.alignment=TextAnchor.UpperLeft;
                value.lineSpacing=_receipt.lineSpacing;
                value.verticalOverflow=VerticalWrapMode.Overflow;
            }
            _status=MakeLabel(_panel,"Feedback",14,Gold);
            _bagScroll=Scroll(_panel,"Backpack",true);
            _chestScroll=Scroll(_panel,"Chest",true);
            _clear=Control(_panel,"ClearSelection",Moss,Cream,out _clearLabel,clear);
            _close=Control(_panel,"Back",Moss,Cream,out _closeLabel,close);
            _confirm=Control(_panel,"ConfirmTransfer",Gold,Ink,out _confirmLabel,confirm);
            VaalaraChrome.Primary((Image)_confirm.targetGraphic);
            _bagScroll.GetComponent<Image>().color=_chestScroll.GetComponent<Image>().color=_receiptScroll.GetComponent<Image>().color=Color.clear;
            _close.gameObject.SetActive(false);
            _confirmLabel.fontStyle=FontStyle.Bold;
            _root.SetActive(false);
        }

        internal void Show()
        {
            _focus=EventSystem.current?.currentSelectedGameObject;
            if (_localEventSystem!=null) _localEventSystem.SetActive(EventSystem.current==null);
            _lastSize=Vector2.zero;
            _root.SetActive(true);
            if(EventSystem.current==null)
            {
                _localEventSystem=new GameObject("ChestEventSystem",typeof(EventSystem),typeof(StandaloneInputModule));
                _localEventSystem.transform.SetParent(_root.transform,false);
            }
            _panel.GetComponentInChildren<Button>()?.Select();
            UpdateLayout();
        }

        internal void Hide()
        {
            if (_root==null) return;
            if(EventSystem.current?.currentSelectedGameObject!=null && EventSystem.current.currentSelectedGameObject.transform.IsChildOf(_root.transform))
                EventSystem.current.SetSelectedGameObject(null);
            _root.SetActive(false);
            if(_focus!=null && _focus.activeInHierarchy) EventSystem.current?.SetSelectedGameObject(_focus);
            _focus=null;
        }

        internal void Dispose() { if(_root!=null) UnityEngine.Object.Destroy(_root); }

        internal void UpdateLayout()
        {
            var size=new Vector2(Screen.width,Screen.height);
            if(_lastSize==size) return;
            _lastSize=size;
            bool wide=size.x>=800 && size.x>=size.y;
            _header.Layout(chest:true);

            var dialogTitle=(RectTransform)_panel.Find("DialogHeader/DialogTitle");
            dialogTitle.offsetMin=new Vector2(wide?96:73,dialogTitle.offsetMin.y);
            _chestArt.rectTransform.SetParent(dialogTitle.parent,false);
            Place(_chestArt.rectTransform,0,.13f,0,.61f);
            _chestArt.rectTransform.offsetMin=new Vector2(wide?24:15,0);
            _chestArt.rectTransform.offsetMax=new Vector2(wide?86:66,0);
            Place(_bagSurface.rectTransform,.024f,.464f,.486f,.968f);
            Place(_chestSurface.rectTransform,.498f,.464f,.96f,.968f);
            Place(_reviewSurface.rectTransform,.024f,.052f,.96f,.45f);
            Place(_bagTitle.rectTransform,.037f,wide?.889f:.866f,.482f,.965f);
            Place(_chestTitle.rectTransform,.510f,wide?.889f:.866f,.955f,.965f);
            Place((RectTransform)_bagScroll.transform,.029f,.467f,.487f,wide?.889f:.863f);
            Place((RectTransform)_chestScroll.transform,.511f,.467f,.959f,wide?.889f:.863f);
            Place(_bagCount.rectTransform,.196f,wide?.889f:.866f,.477f,.965f);
            Place(_chestCount.rectTransform,.676f,wide?.889f:.866f,.952f,.965f);
            Place(_receiptTitle.rectTransform,.039f,.374f,.958f,.433f);
            Place((RectTransform)_receiptScroll.transform,.039f,wide?.142f:.196f,.960f,.369f);
            Place(_status.rectTransform,.039f,wide?.056f:.133f,wide?.408f:.968f,wide?.138f:.192f);
            Place((RectTransform)_clear.transform,wide?.585f:.045f,.056f,wide?.744f:.44f,.128f);
            Place((RectTransform)_close.transform,wide?.63f:.28f,.056f,wide?.746f:.445f,.128f);
            Place((RectTransform)_confirm.transform,wide?.758f:.455f,.056f,.96f,.128f);
            _receipt.fontSize=wide?17:15;
            _bagAfter.fontSize=_chestAfter.fontSize=_receipt.fontSize;
            _bagTitle.fontSize=_chestTitle.fontSize=_receiptTitle.fontSize=wide?22:15;
            foreach(var row in _rows) LayoutStack(row,wide);
            ReflowReceipt();
        }

        internal void Populate(InventoryManager inventory)
        {
            _receiptTitle.text=T("Prévia da transferência","Transfer preview");
            _confirmLabel.text=T("Confirmar transferência","Confirm transfer");
            _closeLabel.text=T("Voltar","Back");
            _clearLabel.text=T("Limpar seleção","Clear selection");
            _rows.Clear();
            Clear(_bagScroll); Clear(_chestScroll);
            foreach(var slot in inventory.Slots) AddStack(inventory,false,slot);
            for(int i=0;i<inventory.HouseChestCapacity;i++)
                if(inventory.TryGetHouseChestSlot(i,out var slot)) AddStack(inventory,true,slot);
            ShowEmpty(_bagScroll,T("Mochila vazia","Backpack is empty"));
            ShowEmpty(_chestScroll,T("Baú vazio","Chest is empty"));
            _bagScroll.verticalNormalizedPosition=_chestScroll.verticalNormalizedPosition=1;
        }

        private static void Clear(ScrollRect scroll)
        {
            for(int i=scroll.content.childCount-1;i>=0;i--)
            {
                var old=scroll.content.GetChild(i);
                old.SetParent(null,false); old.gameObject.SetActive(false); UnityEngine.Object.Destroy(old.gameObject);
            }
        }

        private static void ShowEmpty(ScrollRect scroll,string message)
        {
            if(scroll.content.childCount!=0) return;
            var label=MakeLabel(scroll.content,"Empty",15,Cream);
            label.alignment=TextAnchor.MiddleCenter; label.text=message;
            label.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,78);
        }

        private void AddStack(InventoryManager inventory,bool fromChest,InventorySlot slot)
        {
            if(slot==null || slot.IsEmpty || !inventory.TryGetItemData(slot.ItemId,out var item)) return;
            var scroll=fromChest?_chestScroll:_bagScroll;
            var row=new StackRow { FromChest=fromChest,Index=slot.SlotIndex,Before=slot.Amount,Max=inventory.GetChestTransferableAmount(fromChest,slot.SlotIndex),
                ItemId=item.Id,Name=ItemDisplayNameFormatter.GetFullName(item) };
            row.Plate=MakePlate(scroll.content,"Slot"+slot.SlotIndex,Moss);
            row.Plate.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,98);
            var icon=MakePlate(row.Plate.transform,"ItemIcon",Color.white);
            icon.sprite=InventoryItemPresentation.Icon(item);icon.preserveAspect=true;icon.enabled=icon.sprite!=null;
            Place(icon.rectTransform,.025f,.535f,.19f,.945f);
            var label=MakeLabel(row.Plate.transform,"ItemName",16,Cream);
            label.text=row.Name; label.fontStyle=FontStyle.Bold;
            label.resizeTextForBestFit=true;label.resizeTextMinSize=13;label.resizeTextMaxSize=16;
            Place(label.rectTransform,.21f,.61f,.97f,.98f);
            row.Stock=MakeLabel(row.Plate.transform,"Stock",13,Gold);
            Place(row.Stock.rectTransform,.04f,.40f,.98f,.64f);
            row.Action=MakeLabel(row.Plate.transform,"Direction",13,Cream);
            row.Action.text=fromChest?T("Retirar","Withdraw"):T("Guardar","Deposit");
            row.Action.alignment=TextAnchor.MiddleRight;
            row.Remaining=MakeLabel(row.Plate.transform,"Remaining",12,Cream);
            row.All=Control(row.Plate.transform,"All",Deep,Cream,out var all,()=>Edit(row,row.Max));
            all.text=T("Tudo","All");
            all.fontSize=14;
            var plate=MakePlate(row.Plate.transform,"Quantity",new Color32(25,38,31,255));
            LedgerSurface.Border(plate,new Color32(137,124,85,255));
            plate.raycastTarget=true;
            row.Field=plate.gameObject.AddComponent<InputField>();row.Field.targetGraphic=plate;
            var number=MakeLabel(plate.transform,"Value",16,Cream);number.alignment=TextAnchor.MiddleCenter;
            Place(number.rectTransform,.03f,.02f,.97f,.98f);
            row.Field.textComponent=number; row.Field.contentType=InputField.ContentType.IntegerNumber;
            row.Field.onValueChanged.AddListener(s=>Edit(row,int.TryParse(s,out int n)?n:0));
            row.Field.onEndEdit.AddListener(s=>row.Field.SetTextWithoutNotify(row.Quantity.ToString()));
            row.Icon=icon; row.Label=label;
            LayoutStack(row,Screen.width>760);
            LedgerSurface.Border(row.Plate,new Color32(92,99,71,255));
            var plateTransform=row.Plate.transform;
            row.Edges=new[]{plateTransform.Find("TopRule").GetComponent<Image>(),plateTransform.Find("BottomRule").GetComponent<Image>(),
                plateTransform.Find("LeftRule").GetComponent<Image>(),plateTransform.Find("RightRule").GetComponent<Image>()};
            _rows.Add(row);
        }

        private static void LayoutStack(StackRow row,bool wide)
        {
            row.Plate.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,wide?75:103);
            Place(row.Icon.rectTransform,.013f,wide?.28f:.55f,wide?.095f:.18f,.92f);
            Place(row.Stock.rectTransform,wide?.11f:.20f,wide?.65f:.78f,wide?.57f:.98f,.98f);
            Place(row.Label.rectTransform,wide?.11f:.20f,wide?.33f:.51f,wide?.57f:.98f,wide?.68f:.82f);
            Place(row.Remaining.rectTransform,wide?.11f:.032f,wide?.025f:.007f,.975f,wide?.32f:.23f);
            Place(row.Action.rectTransform,wide?.55f:.01f,wide?.31f:.238f,wide?.72f:.45f,wide?.85f:.515f);
            Place((RectTransform)row.Field.transform,wide?.735f:.47f,wide?.29f:.232f,wide?.843f:.70f,wide?.85f:.511f);
            Place((RectTransform)row.All.transform,wide?.855f:.72f,wide?.29f:.232f,.978f,wide?.85f:.511f);
        }

        private void Edit(StackRow row,int desired)=>_select(row.FromChest,row.Index,Mathf.Clamp(desired,0,row.Max));

        internal void Render(InventoryManager inventory,Dictionary<int,int> deposits,Dictionary<int,int> withdrawals,ChestTransferPreview preview,string status)
        {
            _confirm.interactable=preview!=null;
            _clear.interactable=deposits.Count>0 || withdrawals.Count>0;
            int occupied=0;
            foreach(var slot in inventory.Slots) if(slot!=null && !slot.IsEmpty) occupied++;
            _bagTitle.text=T("Mochila","Backpack");
            _chestTitle.text=T("Baú","Chest");
            _bagCount.text=occupied+" / "+inventory.Capacity+T(" ESPAÇOS"," SLOTS");
            _chestCount.text=inventory.HouseChestTypeCount+" / "+inventory.HouseChestTypeLimit+T(" TIPOS"," TYPES");
            var changes=new StringBuilder("<b>"+T("Objeto","Item")+"</b>\n");
            var bag=new StringBuilder("<b>"+T("Mochila","Backpack")+"</b>\n");
            var chest=new StringBuilder("<b>"+T("Baú","Chest")+"</b>\n");
            var shown=new HashSet<string>();
            foreach(var row in _rows)
            {
                var selected=row.FromChest?withdrawals:deposits;
                row.Quantity=selected.TryGetValue(row.Index,out int amount)?amount:0;
                int after=row.Before;
                if(preview!=null)
                {
                    string afterId=row.FromChest?preview.ChestSlotItemAfter(row.Index):preview.BackpackSlotItemAfter(row.Index);
                    after=afterId!=row.ItemId?0:row.FromChest?preview.ChestSlotAmountAfter(row.Index):preview.BackpackSlotAmountAfter(row.Index);
                }
                row.Remaining.text=row.Quantity>0?T("No espaço após: ","In slot after: ")+after:"";
                row.Stock.text=T("Espaço ","Slot ")+(row.Index+1)+"  ·  ×"+row.Before+(row.Max==0?T("  ·  Equipado","  ·  Equipped"):"");
                if(!row.Field.isFocused || row.Field.text.Length>0) row.Field.SetTextWithoutNotify(row.Quantity.ToString());
                row.All.interactable=row.Quantity<row.Max;row.Field.interactable=row.Max>0;
                var edgeColor=row.Quantity>0?new Color32(220,195,128,255):new Color32(92,99,71,255);
                foreach(var edge in row.Edges)edge.color=edgeColor;
                row.Edges[2].rectTransform.sizeDelta=new Vector2(row.Quantity>0?3:1,0);
                row.Plate.color=row.Quantity>0?new Color32(65,64,43,255):row.FromChest?new Color32(50,46,35,255):new Color32(30,48,39,255);
                if(row.Quantity==0 || preview==null || !shown.Add(row.ItemId)) continue;
                int chestBefore=0;
                for(int i=0;i<inventory.HouseChestCapacity;i++)
                    if(inventory.TryGetHouseChestSlot(i,out var slot) && slot.ItemId==row.ItemId) chestBefore+=slot.Amount;
                int outgoing=0,incoming=0;
                foreach(var stack in _rows)
                {
                    if(stack.ItemId!=row.ItemId)continue;
                    var source=stack.FromChest?withdrawals:deposits;
                    if(source.TryGetValue(stack.Index,out int qty))
                    {
                        if(stack.FromChest)incoming+=qty;else outgoing+=qty;
                    }
                }
                var directions=new List<string>(2);
                if(outgoing>0)directions.Add(T("Guardar ","Deposit ")+outgoing);
                if(incoming>0)directions.Add(T("Retirar ","Withdraw ")+incoming);
                changes.Append("<b>").Append(row.Name).Append("</b>\n<size=12>").Append(string.Join(" · ",directions)).AppendLine("</size>");
                bag.Append(inventory.GetAmount(row.ItemId)).Append(" → ").Append(preview.BackpackAmountAfter(row.ItemId)).AppendLine("\n<size=12> </size>");
                chest.Append(chestBefore).Append(" → ").Append(preview.ChestAmountAfter(row.ItemId)).AppendLine("\n<size=12> </size>");
            }
            bool hasPreview=preview!=null;
            Place(_receipt.rectTransform,0,0,hasPreview?.47f:1,1);
            Place(_bagAfter.rectTransform,.48f,0,.73f,1);
            Place(_chestAfter.rectTransform,.74f,0,1,1);
            _receipt.text=hasPreview?changes.ToString().TrimEnd():T("Escolha nas duas colunas o que guardar ou retirar.","Choose what to deposit or withdraw in either column.");
            _bagAfter.text=hasPreview?bag.ToString().TrimEnd():"";
            _chestAfter.text=hasPreview?chest.ToString().TrimEnd():"";
            _status.text=status??"";
            ReflowReceipt();
        }

        private void ReflowReceipt()
        {
            if (_receiptScroll==null) return;
            Canvas.ForceUpdateCanvases();
            _receiptScroll.content.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.Max(44,_receipt.preferredHeight+6));
        }
    }
}
