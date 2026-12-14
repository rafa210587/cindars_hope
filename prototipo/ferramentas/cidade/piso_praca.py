"""Piso contínuo debaixo dos pinheiros entre a praça e as casas de Pip e Tovin."""
from bisect import bisect_right
from math import cos, sin
from random import Random
from PIL import Image, ImageDraw, ImageFilter

# Contorno da antiga copa mais a sua sombra, em pixels da pintura-fonte.
CLAREIRAS = (
    ((380,487),(382,478),(389,473),(387,469),(392,465),(389,458),(396,454),(401,446),(409,455),(411,462),(415,465),(413,472),(421,481),(418,497),(408,505),(393,505),(380,499)),
    ((422,488),(424,470),(432,465),(430,453),(438,447),(442,439),(450,449),(453,459),(458,462),(456,469),(465,482),(460,496),(446,503),(429,503)),
    ((495,492),(497,479),(499,468),(502,458),(510,454),(515,449),(523,455),(526,466),(531,476),(537,488),(534,504),(529,512),(509,514),(498,508)),
    ((549,486),(554,476),(551,470),(559,462),(558,456),(565,450),(568,443),(575,451),(575,458),(583,466),(583,471),(588,479),(582,486),(575,494),(560,495)),
)
# A calçada corre entre o jardim e as bancas. Os canteiros da direita e
# da esquerda possuem bordas diferentes, acompanhando a curva da rua.
BORDA = ((373,483),(384,474),(401,465),(413,461),(429,452),(444,448),
         (460,439),(470,436),(480,439),(495,443),(508,445),(520,448),
         (534,454),(550,462),(564,467),(578,469),(588,471),(595,470))

def altura_borda(x):
    i = max(0, min(len(BORDA)-2, bisect_right([p[0] for p in BORDA], x)-1))
    (a,b),(c,d) = BORDA[i:i+2]
    return b+(d-b)*(x-a)/(c-a)

def refletir(x, largura):
    fase = x % (2*largura)
    return min(fase, 2*largura-fase-1)

def restaurar(ground, source):
    """Repinta o substrato nativo antes da divisão em setores."""
    box=(374,434,594,520)
    left,top,right,bottom=box
    mask=Image.new('L',(right-left,bottom-top))
    mold=ImageDraw.Draw(mask)
    for contorno in CLAREIRAS:
        mold.polygon([(x-left,y-top) for x,y in contorno], fill=255)
    # Só um pixel de junção na borda, com textura nítida no interior.
    mask=mask.filter(ImageFilter.GaussianBlur(1.2))
    patch=Image.new('RGB',mask.size)
    cobertura=patch.load()
    amostra=source.convert('RGB').load()
    for j in range(patch.height):
        y=top+j
        for i in range(patch.width):
            x=left+i
            limite=altura_borda(x)+1.2*sin(.22*x)+.6*sin(.59*x)
            if y<limite:
                # Pedra alinhada à altura da praça.
                u=618+refletir(x+int(1.6*sin(y*.14)),24)
                v=446+refletir(y+int(1.5*sin(x*.11)),22)
                cor=amostra[u,v]
            else:
                # Terra com grama baixa e sombra junto à raiz. A luz vem do alto à esquerda.
                u=1044+refletir(x+int(3*cos(y*.23)),10)
                v=589+refletir(y+int(3*sin(x*.17)),16)
                r,g,b=amostra[u,v]
                luz=.87+.10*sin(.07*x+.13*y)+.05*cos(.31*x-.16*y)
                if y-limite<1.8:luz*=.77
                cor=(int((r*.64+17)*luz),int((g*.53+12)*luz),int((b*.65+11)*luz))
            cobertura[i,j]=cor
    pincel=ImageDraw.Draw(patch)
    rng=Random(1204)
    for _ in range(360):
        x=rng.randrange(left,right);y=rng.randrange(top,bottom)
        if y<altura_borda(x)+3:continue
        i,j=x-left,y-top
        if mask.getpixel((i,j))<160:continue
        r,g,b=cobertura[i,j]
        if rng.random()<.40:
            pincel.line((i-1,j,i+1,j),fill=(max(0,r-13),max(0,g-10),max(0,b-3)))
            pincel.point((i,j-1),fill=(r+13,g+7,b+6))
        else:
            pincel.line((i,j,i-1,j-2),fill=(r+8,g+12,b))
    # Touceiras baixas interrompem a superfície entre raízes, sem bloquear a rua.
    for x,y in ((384,491),(400,481),(408,493),(433,485),(449,470),(507,494),
                (519,480),(528,497),(563,478),(578,484)):
        for _ in range(13):
            i=x-left+rng.randrange(-5,6);j=y-top+rng.randrange(-2,3)
            h=rng.randrange(2,5)
            pincel.line((i,j,i-1,j-h),fill=(65,72,24))
            pincel.line((i,j-1,i+1,j-h),fill=rng.choice(((88,94,32),(98,99,38),(118,116,42))))
        for _ in range(3):
            i=x-left+rng.randrange(-4,5);j=y-top-rng.randrange(1,4)
            pincel.point((i,j),fill=(146,125,61))
    ground.paste(patch,box,mask)
    return box


