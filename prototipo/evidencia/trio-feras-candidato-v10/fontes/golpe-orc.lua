-- Golpe de lâmina do campeão orc. Cinco poses do catálogo e o braço pintado
-- articulado no ombro. Pernas fixas no chão. Aseprite 1.3.
-- root = raiz do projeto, out = pasta candidata.
local root,out=app.params.root.."/",app.params.out.."/"
local pc=app.pixelColor
local v9=assert(Image{fromFile=root.."Library/TrioV9Congelada/arte/0-4.png"})
local src=assert(Image{fromFile=root.."Library/TrioCels/0-4.png"})
local W=160
local function cell(im,j,d) local o=Image(W,W);o:drawImage(im,Point(-W*(j-1),-W*d));return o end
local function inside(x,y,p)
  local r,k=false,#p
  for i=1,#p do local a,b=p[i],p[k]
    if (a[2]>y)~=(b[2]>y) and x<(b[1]-a[1])*(y-a[2])/(b[2]-a[2])+a[1] then r=not r end
    k=i
  end
  return r
end
-- Scale2x duas vezes antes do giro: mantém o contorno sem criar cores.
local function twice(im)
  local o=Image(im.width*2,im.height*2)
  local function g(x,y) if x<0 or y<0 or x>=im.width or y>=im.height then return 0 end return im:getPixel(x,y) end
  for y=0,im.height-1 do for x=0,im.width-1 do
    local e=g(x,y);local b,d,f,h=g(x,y-1),g(x-1,y),g(x+1,y),g(x,y+1)
    local p,q,r,s=e,e,e,e
    if b~=h and d~=f then p=d==b and d or e;q=b==f and f or e;r=d==h and d or e;s=h==f and f or e end
    o:drawPixel(2*x,2*y,p);o:drawPixel(2*x+1,2*y,q);o:drawPixel(2*x,2*y+1,r);o:drawPixel(2*x+1,2*y+1,s)
  end end
  return o
end
-- Por vista: pose do catálogo -> braço, ombro (pivô) e placa que cobre a junta.
local rig={
 [0]={side=1,waist=107,
  [1]={{{89,94},{98,94},{103,98},{113,107},{114,129},{96,122},{95,115},{91,108},{89,102}},92,95,{86,78,100,95}},
  [4]={{{90,84},{101,85},{115,103},{115,115},{105,113},{95,104},{90,99}},89,91,{80,78,90,94}},
  [6]={{{78,65},{113,65},{113,92},{101,98},{92,98},{92,84},{91,81},{88,80},{83,79},{80,74},{78,70}},93,92,{82,79,91,94}},
  [9]={{{91,95},{103,95},{105,108},{114,117},{115,136},{105,134},{97,119},{94,111},{91,103}},95,97,{88,78,104,95}},
  [16]={{{89,95},{100,95},{104,108},{113,111},{114,136},{99,135},{87,121},{89,112}},94,97,{88,78,104,95}}},
 [7]={side=-1,waist=107,
  [1]={{{47,94},{66,94},{70,97},{70,104},{65,110},{63,111},{62,117},{54,124},{47,124}},63,94,{55,80,72,95}},
  [4]={{{46,69},{72,68},{72,76},{66,81},{64,86},{67,96},{60,95},{46,89}},67,90,{64,78,77,93}},
  [6]={{{49,53},{83,53},{83,66},{68,73},{64,77},{63,92},{56,90},{49,81}},63,88,{63,74,79,92}},
  [9]={{{45,81},{56,82},{58,90},{66,94},{66,99},{57,105},{45,104}},65,95,{57,73,78,95}},
  [16]={{{45,95},{64,95},{69,98},{69,104},{65,110},{62,112},{62,117},{54,125},{45,125}},62,96,{55,80,72,95}}},
}
-- pose, graus (positivo ergue o braço), deslocamento do tronco
local timing={
 [0]={[2]={1,5,-1,0},[3]={1,12,-1,1},[4]={4,-3,-1,0},[5]={4,16,-2,0},[6]={6,-24,-1,0},[7]={6,-9,-1,1},[8]={6,3,-2,2},
  [10]={9,-5,1,1},[11]={9,-8,1,2},[12]={9,-3,0,1},[13]={16,7,0,1},[14]={16,4,0,1},[15]={16,2,0,0}},
 [7]={[2]={1,8,-1,0},[3]={1,20,-1,1},[4]={4,-20,-1,0},[5]={4,-4,-1,1},[6]={6,-20,-1,0},[7]={6,-8,-1,1},[8]={6,4,-2,2},
  [10]={9,-9,1,-1},[11]={9,-18,1,0},[12]={9,-28,0,1},[13]={16,22,0,1},[14]={16,12,0,1},[15]={16,5,0,0}},
}
local big,masks={},{}
-- Remove pedaços desconectados menores que min pixels.
local function solid(im,min)
  local seen={}
  for y=0,W-1 do for x=0,W-1 do
    if not seen[y*W+x] and pc.rgbaA(im:getPixel(x,y))>0 then
      local st,all={y*W+x},{};seen[y*W+x]=true
      while #st>0 do local q=table.remove(st);all[#all+1]=q
        for _,o in ipairs{-W-1,-W,-W+1,-1,1,W-1,W,W+1} do local t=q+o
          if t>=0 and t<W*W and not seen[t] and pc.rgbaA(im:getPixel(t%W,t//W))>0 then seen[t]=true;st[#st+1]=t end
        end
      end
      if #all<min then for _,q in ipairs(all) do im:drawPixel(q%W,q//W,0) end end
    end
  end end
  return im
end
-- Separa braço e resto uma única vez por pose. A franja translúcida que
-- contornava o braço sai com ele, e o vão mostra até 3 px da arte original.
local function split(im,poly,px,py,reach)
  local arm,rest=Image(W,W),Image(W,W)
  for y=0,W-1 do for x=0,W-1 do
    local c=im:getPixel(x,y)
    if pc.rgbaA(c)>0 then (inside(x+.5,y+.5,poly) and arm or rest):drawPixel(x,y,c) end
  end end
  local fringe={}
  for y=2,W-3 do for x=2,W-3 do
    local c=rest:getPixel(x,y)
    if pc.rgbaA(c)>0 then
      local near,open=false,false
      for v=-2,2 do for u=-2,2 do
        if pc.rgbaA(arm:getPixel(x+u,y+v))>0 then near=true end
        if math.abs(u)+math.abs(v)==1 and pc.rgbaA(im:getPixel(x+u,y+v))==0 then open=true end
      end end
      if near and (pc.rgbaA(c)<190 or open) and (x-px)^2+(y-py)^2>60 then fringe[#fringe+1]={x,y} end
    end
  end end
  for _,q in ipairs(fringe) do rest:drawPixel(q[1],q[2],0) end
  solid(rest,60);solid(arm,14)
  local keep=rest:clone()
  for y=3,W-4 do for x=3,W-4 do
    local c=arm:getPixel(x,y)
    if pc.rgbaA(c)>190 then
      local near=(x-px)^2+(y-py)^2<=36
      for v=-3,3 do for u=-3,3 do if u*u+v*v<=reach*reach and pc.rgbaA(rest:getPixel(x+u,y+v))>190 then near=true end end end
      if near then keep:drawPixel(x,y,c) end
    end
  end end
  return arm,rest,keep
end
local function build(d,j)
  local base,deg,dx,dy=table.unpack(timing[d][j])
  local view=rig[d];local poly,px,py,cover=table.unpack(view[base])
  local im=cell(src,base,d)
  local legs,arm,body,plate=Image(W,W),Image(W,W),Image(W,W),Image(W,W)
  local key=d.."/"..base
  if not big[key] then
    local a,rest,keep=split(im,poly,px,py,(base==4 or base==6 or d==7 and base<9) and 1 or 3)
    big[key]=twice(twice(a));masks[key]={rest,keep}
  end
  local rest,keep=table.unpack(masks[key])
  for y=0,W-1 do for x=0,W-1 do
    local c=keep:getPixel(x,y)
    if pc.rgbaA(c)>0 then
      if y>=view.waist-3 then legs:drawPixel(x,y,c) end
      if y<view.waist then body:drawPixel(x+dx,y+dy,c) end
    end
    if x>=cover[1] and y>=cover[2] and x<=cover[3] and y<=cover[4] then
      c=rest:getPixel(x,y);if pc.rgbaA(c)>0 then plate:drawPixel(x+dx,y+dy,c) end
    end
  end end
  local a=math.rad(deg*view.side);local co,si=math.cos(a),math.sin(a)
  local b=big[key]
  for y=20,W-2 do for x=20,W-2 do
    local u,v=x-dx-px,y-dy-py
    local sx,sy=px+u*co-v*si,py+u*si+v*co
    local qx,qy=math.floor((sx+.5)*4),math.floor((sy+.5)*4)
    if qx>=0 and qy>=0 and qx<640 and qy<640 then
      local c=b:getPixel(qx,qy);if pc.rgbaA(c)>0 then arm:drawPixel(x,y,c) end
    end
  end end
  -- Ilhas de poucos pixels da composição saem de todas as camadas.
  local all={legs,body,arm,plate}
  local function on(q) for _,m in ipairs(all) do if pc.rgbaA(m:getPixel(q%W,q//W))>100 then return true end end end
  local seen={}
  for q0=W*20,W*150 do if not seen[q0] and on(q0) then
    local st,list={q0},{};seen[q0]=true
    while #st>0 do local q=table.remove(st);list[#list+1]=q
      for _,o in ipairs{-W-1,-W,-W+1,-1,1,W-1,W,W+1} do local t=q+o;if not seen[t] and on(t) then seen[t]=true;st[#st+1]=t end end
    end
    if #list<10 then for _,q in ipairs(list) do for _,m in ipairs(all) do m:drawPixel(q%W,q//W,0) end end end
  end end
  return all
end
local doc=Sprite(W,W,ColorMode.RGB)
local ref=doc.layers[1];ref.name="Original";ref.isVisible=false
local layers={}
for i,n in ipairs{"Pernas","Corpo","Braço da lâmina","Ombreira"} do layers[i]=doc:newLayer();layers[i].name=n end
local sheet=Image(2560,1280)
local map={[0]={0,false},[5]={7,true}}
for d=0,7 do for j=1,16 do
  local n=d*16+j;local f=n==1 and doc.frames[1] or doc:newEmptyFrame();f.duration=.063
  local raw=cell(v9,j,d);doc:newCel(ref,f,raw)
  local m=map[d]
  if m and timing[m[1]][j] then
    for k,im in ipairs(build(m[1],j)) do if not im:isEmpty() then
      if m[2] then im:flip(FlipType.HORIZONTAL) end
      doc:newCel(layers[k],f,im);sheet:drawImage(im,Point(W*(j-1),W*d))
    end end
  else doc:newCel(layers[2],f,raw);sheet:drawImage(raw,Point(W*(j-1),W*d)) end
end end
for i,t in ipairs{"L","SE","S","SO","O","NO","N","NE"} do doc:newTag(i*16-15,i*16).name="Golpe "..t end
doc:saveAs(out.."orc-4.aseprite");sheet:saveAs(out.."0-4.png");doc:close();print("OK")
