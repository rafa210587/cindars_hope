using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Runtime
{
    /// <summary>Cartographic symbols with distinct silhouettes at native map scale.</summary>
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class VaalaraMapSymbol : MaskableGraphic
    {
        internal int Kind;
        private void LateUpdate()
        {
            if(Kind==6)canvasRenderer.SetAlpha(UnityEngine.EventSystems.EventSystem.current?.currentSelectedGameObject==transform.parent.gameObject?1:0);
        }
        protected override void OnPopulateMesh(VertexHelper mesh)
        {
            mesh.Clear();
            float s=rectTransform.rect.width*.5f;
            var dark=new Color32(18,34,27,255);
            void Triangle(Vector2 a,Vector2 b,Vector2 c,Color tone)
            {
                int n=mesh.currentVertCount;
                mesh.AddVert(a*s,tone,Vector2.zero);mesh.AddVert(b*s,tone,Vector2.zero);mesh.AddVert(c*s,tone,Vector2.zero);
                mesh.AddTriangle(n,n+1,n+2);
            }
            void Line(Vector2 a,Vector2 b,float width,Color tone)
            {
                var dir=(b-a).normalized;
                var side=new Vector2(-dir.y,dir.x)*width;
                Triangle(a-side,a+side,b+side,tone);Triangle(a-side,b+side,b-side,tone);
            }
            if(Kind==6)
            {
                for(int i=0;i<48;i++)
                {
                    float a=2*Mathf.PI*i/48,b=2*Mathf.PI*(i+1)/48;
                    Line(new Vector2(Mathf.Cos(a),Mathf.Sin(a))*.97f,new Vector2(Mathf.Cos(b),Mathf.Sin(b))*.97f,.038f,color);
                }
            }
            else if(Kind==4 || Kind==5)
            {
                int sides=Kind==4?40:8;
                Color fill=Kind==4?new Color(color.r,color.g,color.b,.21f):color;
                Color edge=Kind==4?new Color(color.r,color.g,color.b,.86f):dark;
                for(int i=0;i<sides;i++)
                {
                    float a=i*Mathf.PI*2/sides,b=(i+1)*Mathf.PI*2/sides;
                    var p=new Vector2(Mathf.Cos(a),Mathf.Sin(a))*.95f;
                    var q=new Vector2(Mathf.Cos(b),Mathf.Sin(b))*.95f;
                    Triangle(Vector2.zero,q,p,fill);
                    if(Kind!=4 || i%2==0) Line(p,q,Kind==4?.028f:.17f,edge);
                }
            }
            else if(Kind==0)
            {
                for (int i=0;i<28;i++)
                {
                    float a=i*Mathf.PI/14,b=(i+1)*Mathf.PI/14;
                    var p=new Vector2(Mathf.Cos(a),Mathf.Sin(a))*.82f;
                    var q=new Vector2(Mathf.Cos(b),Mathf.Sin(b))*.82f;
                    Triangle(Vector2.zero,p,q,new Color32(46,135,141,255)); Line(p,q,.15f,new Color32(255,242,206,255)); Line(p*1.16f,q*1.16f,.055f,new Color32(18,58,64,255));
                }
            }
            else if(Kind==1)
            {
                var p=Vector2.up*.84f;
                for(int i=0;i<4;i++)
                {
                    var q=new Vector2(p.y,-p.x);
                    Triangle(Vector2.zero,p,q,new Color32(229,187,97,255)); Line(p,q,.13f,new Color32(87,64,35,255));Line(p*1.14f,q*1.14f,.05f,new Color32(255,241,191,255));p=q;
                }
            }
            else if(Kind==2)
            {
                Color red=new Color32(201,92,67,255);
                var a=new Vector2(-1,1);var b=new Vector2(1,1);var c=new Vector2(.32f,.46f);var d=new Vector2(1,0);var e=new Vector2(-.68f,0);
                Triangle(a,b,c,red);Triangle(a,c,e,red);Triangle(c,d,e,red);
                Triangle(a,e,new Vector2(-1,-1),red);Triangle(e,new Vector2(-.68f,-1),new Vector2(-1,-1),red);
            }
            else
            {
                var p=Vector2.up;
                for(int i=0;i<4;i++)
                {
                    Line(p,p*.66f,.12f,dark);Line(p,p*.66f,.05f,color);p=new Vector2(p.y,-p.x);
                }
            }
        }
    }
}
