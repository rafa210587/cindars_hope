-- Aseprite 1.3. Cada coluna é uma pose, sem interpolação ou malha.
local base=app.params.root.."/"
local kind=tonumber(app.params.kind)
local names={"orc","wyvern","golem"}
local name=names[kind+1]
local tags={"L","SE","S","SO","O","NO","N","NE"}
local poses={"Repouso","Passada","Impacto","Exposto","Golpe","Especial","Tecnica"}
local function source(row)
  return assert(Image{fromFile=base.."Library/TrioCels/"..kind.."-"..row..".png"})
end
local rgb=app.pixelColor.rgba
local function ramp(s)
  local a={}
  for h in s:gmatch("%x+") do
    local n=tonumber(h,16)
    a[#a+1]=rgb(n>>16,(n>>8)&255,n&255,255)
  end
  return a
end
local hues={
  ramp("1b131b 30202a 493138 654539 795549 a77857 d3ac82 e8c9a0"),
  ramp("190f21 29172f 402343 583259 784574 9f6394 c58ca8 eed6bc"),
  ramp("231a2a 362939 514052 665575 8877a0 b494bc cdbbdf f4dac6")
}
-- Contato da sola, inclinação do calcanhar e flexão das garras.
local feet={
 {
  {"  1111111"," 123443321"," 133222331","  14566541"," 1234443321"," 13455544321","123333333321","111111111111"},
  {"  1111111"," 123343321"," 133222331"," 14566541"," 12344432111"," 134455555431","1233333333321","1111111111111"},
  {"  1111111"," 123443321"," 133222331"," 14566541","123444321","13445554321"," 12233444321","   111111111"},
  {" 1111111","123443321","13222231","14566541","123444321"," 134555321","  12333321","   111111"}
 },
 {
  {"  1111"," 123431"," 134531"," 1344331111","1233344344311"," 1267537656751","  1187118711871","     1   1   1"},
  {"  1111"," 123431"," 134431"," 134333111111","12334434443451"," 12677567756781","  111111111111"},
  {" 1111","123431","134431","13443311"," 133434431","  167536751","   18711871","     1   1"},
  {" 1111","123431","134431","13443311"," 13434431","  1675671","   181181"}
 },
 {
  {"   1111","  155651"," 15677651","1456777651","13567766541"," 13455544531","  1223333221","    1111111"},
  {"  11111"," 1556651","145677651","13678776511","145676677651"," 134555555431"," 122333333221","  1111111111"},
  {"  11111"," 1556651","145677651","1367877651"," 1456766651","  134554431","   12233221","     11111"},
  {" 11111","1556651","14677651","135677651"," 14566541","  1345431","   12221","    111"}
 }
}
feet[1][1]={"  111111111"," 12345443321"," 14455554431"," 12333333321","1345556654321","1456677765541","13445555443321","12223333332221"," 111111111111"}
feet[1][2]={"  111111111"," 12345444321"," 14455554431"," 123333333211","13455565655431","145667776554431","134455554433321","122233333322221"," 1111111111111"}
feet[2][1]={"  111111"," 12344531"," 13455543111"," 13444334553111","1234455443444551","13556556655656771"," 16787678767877881","  1781188118711181","    1  1   1    1"}
feet[2][2]={"  111111"," 12344531"," 13455543111"," 13444334553111","123445544344455111","135565566556567771"," 16787678767877881","  1781188118711111","    1  1   1"}
feet[3][1]={"     111111","   114556651","  13556777651"," 1456778877651","135677888876651","1345677777655431"," 124556665544321","  1223333333221","    1111111111"}
feet[3][2]={"    111111","  114556651"," 1355677765111","145677887776651","1356778888777651","13456777776555431"," 1245566655443321","  12233333332221","    11111111111"}
local function stamp(im,x,y,lines,far)
  local palette=hues[kind+1]
  for j,line in ipairs(lines) do
    for i=1,#line do
      local n=tonumber(line:sub(i,i))
      if n then im:drawPixel(x+i-1,y+j-1,palette[far and n>2 and n-1 or n]) end
    end
  end
end
-- 16 desenhos por perna. Contato de calcanhar, apoio, saída na ponta,
-- recolhimento, passagem do joelho e extensão. A outra começa no quadro 9.
local forward={9,7,5,2,0,-2,-5,-7,-9,-9,-7,-4,0,4,7,9}
local up={0,0,0,0,0,0,0,0,1,3,5,6,6,4,2,1}
local shoes={1,2,2,2,2,2,2,2,3,3,4,4,4,3,1,1}
local knee={0,0,1,1,0,0,0,1,1,2,3,4,4,3,2,1}
local bob={0,1,2,1,0,-1,-2,-1,0,1,2,1,0,-1,-2,-1}
local sway={0,1,1,2,2,2,1,1,0,-1,-1,-2,-2,-2,-1,-1}
local arm={-3,-4,-4,-3,-2,-1,0,2,3,4,4,3,2,1,0,-2}
local wing={0,1,2,2,1,0,-1,-2,-3,-4,-5,-5,-4,-3,-2,-1}
local function round(n) return math.floor(n+.5) end
local function leg(im,left,rear,d,j)
  local s=left and -1 or 1
  local k=left and (j+7)%16+1 or j
  local far=left==rear
  local depth=({0,.62,1,.62,0,-.62,-1,-.62})[d+1]
  local width=({1,.68,.12,.68,1,.68,.12,.68})[d+1]
  local x=80+s*(kind==1 and 11 or 9)
  local hipY=kind==1 and 108 or 109
  local ankle=x+round(width*forward[k])+s*2
  local floor=132+(far and -3 or 0)+round(depth*forward[k]*.55)-up[k]
  local heel=floor-7
  local joint=x+round(width*forward[k]*.46)+knee[k]+(kind==1 and -3 or 1)
  local jy=round((hipY+heel)*.5)-round(up[k]*.45)
  local pal=hues[kind+1]
  -- Dois segmentos opacos, com caneleira e borda de um pixel.
  local function segment(x0,y0,x1,y1,r)
    for y=y0,y1 do
      local cx=round(x0+(x1-x0)*(y-y0)/math.max(1,y1-y0))
      for dx=-r,r do
        local n=math.abs(dx)==r and 1 or dx<=-r+2 and 2 or dx>=r-1 and 3 or 4
        if dx==1 and y<y1-1 then n=5 end
        im:drawPixel(cx+dx,y,pal[far and n>2 and n-1 or n])
      end
    end
  end
  segment(x+sway[j],hipY-4+bob[j],joint,jy+1,kind==1 and 6 or 7)
  segment(joint,jy,ankle,heel+3,kind==1 and 4 or 6)
  if kind==2 then
    stamp(im,joint-5,jy-4,{"    111","  114651"," 14567761","1456777651"," 14567651","  134541","    111"},far)
  elseif kind==0 then
    stamp(im,joint-5,jy-2,{"1223333321","1245655421"," 12222221"},far)
  else
    stamp(im,joint-3,jy-2,{" 14451","1345541"," 12331"},far)
  end
  stamp(im,ankle-(shoes[k]<3 and 7 or 5),heel,feet[kind+1][shoes[k]],far)
end
local function walk(parts,original,d,j)
  local rear=d>=5
  leg(parts[1],rear,rear,d,j)
  leg(parts[2],not rear,rear,d,j)
  local dx,dy=sway[j],bob[j]
  local dir=rear and -1 or 1
  -- Interior do quadril e do encaixe das ombreiras. A arte superior
  -- cobre este preenchimento; nas poses abertas fica visível a articulação.
  local p=hues[kind+1]
  local function cap(cx,cy,profile)
    for i,r in ipairs(profile) do for u=-r,r do
      parts[3]:drawPixel(cx+dx+u,cy+dy+i-1,p[math.abs(u)==r and 1 or math.abs(u)>r-3 and 2 or 3])
    end end
  end
  if kind==1 then
    cap(81,106,{12,13,13,13,13,13,12,11,11,10,9,7,5,3})
    stamp(parts[3],74+dx,111+dy,{' 334556655433','  3445544332','  234554432','   2344432','    23332','      22'},rear)
    cap(68,103,{4,5,5,5,5,4,4,3,3,2})
    if rear then cap(75,102,{7,8,8,8,8,8,7,7,6,6,5,4,3})
    else
      cap(62,106,{3,5,6,7,7,7,6,5,4,3,2})
    end
  else
    cap(80,106,{12,13,14,14,14,14,14,13,12,11,9,7,5})
    if kind~=0 then for _,s in ipairs({-1,1}) do
      local cx=kind==0 and 80+s*(s==dir and 14 or 20) or 80+s*20
      cap(cx,kind==0 and 90 or 86,{3,4,5,6,6,6,6,6,5,5,4,3,2})
      local jointX=80+s*(kind==0 and (s==dir and 10 or 13) or 14)
      cap(jointX,90,{3,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,4,4,4,3,3,2})
    end end
  end
  local function pixel(x,y)
    if kind==0 then
      if rear then
        -- Borda da perna distante, que antes viajava com o braço.
        if y>=111 and x>=62 and x<=67 then return end
        if y>=116 and (x>=61 or y>=124) then return end
      else
        if y>=118 and x<90 and not (x>=73 and x<=81 and y<=125) then return end
        if y>=118 and x>=90 and y>x+25 then return end
        if y>=130 then return end
      end
    elseif kind==2 then
      if y>=110 and x>=(rear and 61 or 69) and x<=(rear and 92 or 98) and (x<76 or x>84 or y>123) then return end
      if rear and y>=116 and x>=89 then return end
      if not rear and x<=69 and y>=116-math.floor(math.abs(x-61)*.38) then return end
      if y>=120 and (x<=61 or x>=98) then return end
    elseif rear then
      if y>=109 and x>81 then return end
    elseif y>=112 and x>=63 and not (x>=73 and x<=87 and y<=115) then return end
    local p=original:getPixel(x,y)
    if app.pixelColor.rgbaA(p)==0 then return end
    local layer,mx,my=3,dx,dy
    if kind~=1 then
      local left=x<=(kind==0 and (rear and y>=106 and 63 or 67) or 68)
      local right=x>=(kind==0 and 90 or 96)
      if (left or right) and y>=(kind==0 and 94 or 91) then
        local a=(left and -1 or 1)*arm[j]
        layer=4
        mx=dx+round(a*((d==2 or d==6) and .25 or .60))
        my=dy+round(a*dir*.45)
        -- O afastamento do braço revela a própria arte junto do corte,
        -- na largura exata do vão, em vez do preenchimento chapado.
        if kind==0 then
          local out=left and dx-mx or mx-dx
          local edge=left and (rear and y>=106 and 63 or 67)-x or x-90
          if edge<out or y-94<my-dy then parts[3]:drawPixel(x+dx,y+dy,p) end
        end
      end
    else
      if (rear and y>=108 and x<=81) or (not rear and y>=113 and x<63 and not (x<=51 and y<=120)) then
        layer=4;mx=dx+round(arm[(j+3)%16+1]*.5);my=dy+round(wing[j]*.4)
      elseif (x<69 and (y<86+(69-x)*.8 or x<55 and y<113 or x<=51 and y<=120)) or rear and x>88 and y<104 then
        layer=4;my=dy+wing[j]
        if x>=54 and x<=105 and y>=71 then
          for a=math.min(0,wing[j]),math.max(0,wing[j]) do
            parts[3]:drawPixel(x+dx,y+dy+a,hues[2][2])
          end
        end
      end
    end
    parts[layer]:drawPixel(x+mx,y+my,p)
  end
  for y=36,141 do for x=20,140 do pixel(x,y) end end
  if kind==2 and not rear then
    local ax=dx+round(-arm[j]*((d==2 or d==6) and .25 or .60))
    local ay=dy+round(-arm[j]*.45)
    stamp(parts[4],55+ax,111+ay,{"  2566654321","  3467754321","  2456654321","   23455431","    122221"},false)
  end
end
local function cel(im,x,y,w,h)
  local out=Image(w,h)
  out:drawImage(im,Point(-x,-y))
  return out
end
-- Ação em poses do catálogo. Os cortes são secos e os desenhos de
-- contato não recebem deslocamento nem rotação. Exposição por quadro.
local function action(parts,src,row,j,rear,d)
  local x,y=0,0
  if row==2 or row==3 then
    local kick=(row==3 and {0,1,3,4,4,4,3,3,2,2,1,1,0,0,0,0} or {0,1,2,2,2,2,2,1,1,1,0,0,0,0,0,0})[j]
    if kind==2 then kick=round(kick*.75) end
    x=(d==2 or d==6) and 0 or -kick
    y=(rear and 1 or -1)*round(kick*.55)
  elseif row>=4 and j~=1 and j~=9 and j~=16 then
    local drive=({0,-1,-1,-2,-2,-3,-3,-1,0,2,2,1,1,0,0,0})[j]
    if row~=4 then drive=round(drive*.6) end
    if kind==1 and row==5 and j>=9 then drive=0 end
    x=(d==2 or d==6) and 0 or drive
    y=(d==0 or d==4) and 0 or (rear and -1 or 1)*round(drive*.65)
  end
  if kind==1 and row==5 and j>9 and j<16 then
    -- Asa de fora abre sob tensão e fecha durante a expiração. A tomada
    -- da boca e o encaixe de fogo não mudam de coordenadas.
    local flap=({[10]=-1,[11]=-2,[12]=-3,[13]=-1,[14]=1,[15]=1})[j]
    for py=32,142 do for px=10,150 do
      local p=src:getPixel(px,py)
      if app.pixelColor.rgbaA(p)>0 then
        if px<68 and py<111 and (py<79+(68-px) or px<52) then
          if px>51 or py<83 then
            for h=math.min(0,flap),math.max(0,flap) do
              parts[3]:drawPixel(px,py+h,hues[2][2])
            end
          end
          parts[4]:drawPixel(px,py+flap,p)
        else parts[3]:drawPixel(px,py,p) end
      end
    end end
  else parts[3]:drawImage(src,Point(x,y)) end
end
local function make(row)
  local atlas=source(row)
  local idle=row==1 and kind~=1 and source(0) or atlas
  local doc=Sprite(160,160,ColorMode.RGB)
  local ref=doc.layers[1];ref.name="Original";ref.isVisible=false
  local layers={}
  for n,label in ipairs({"Perna distante","Perna próxima","Corpo","Braços e asas"}) do
    layers[n]=doc:newLayer();layers[n].name=label
  end
  local sheet=Image(2560,1280)
  for d=0,7 do
    local basePose=cel(idle,0,160*d,160,160)
    local mirror=d>=3 and d<=5
    for j=1,16 do
      local n=d*16+j
      local f=n==1 and doc.frames[1] or doc:newEmptyFrame()
      f.duration=row==1 and ({.048,.068,.055})[kind+1] or .063
      local src=cel(atlas,160*(j-1),160*d,160,160)
      local parts={Image(160,160),Image(160,160),Image(160,160),Image(160,160)}
      if row==1 then walk(parts,basePose,d,j)
      else action(parts,src,row,j,d>=5,d) end
      if mirror then src:flip(FlipType.HORIZONTAL) end
      doc:newCel(ref,f,src)
      for m,im in ipairs(parts) do
        if not im:isEmpty() then
          if mirror then im:flip(FlipType.HORIZONTAL) end
          doc:newCel(layers[m],f,im)
          sheet:drawImage(im,Point(160*(j-1),160*d))
        end
      end
    end
  end
  -- Adicionar frames estende etiquetas existentes até o fim da linha do tempo.
  for d=0,7 do
    doc:newTag(d*16+1,d*16+16).name=poses[row+1].." "..tags[d+1]
  end
  local path=base.."prototipo/fontes/trio-cels/"..name.."-"..row..".aseprite"
  doc:saveAs(path);doc:close()
  local check=app.open(path)
  assert(#check.frames==128 and #check.tags==8 and #check.layers==5 and not check.layers[1].isVisible)
  for k=1,8 do
    local tag=check.tags[k]
    assert(tag.fromFrame.frameNumber==(k-1)*16+1 and tag.toFrame.frameNumber==k*16)
  end
  check:close()
  sheet:saveAs(base.."prototipo/arte/trio-cels/"..kind.."-"..row..".png")
  print(name,row,"OK")
end
if app.params.row then make(tonumber(app.params.row)) else for row=0,(kind==2 and 5 or 6) do make(row) end end
