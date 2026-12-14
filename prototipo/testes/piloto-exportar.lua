-- Rodar na pasta prototipo depois de testes/piloto-protagonista.cjs.
local root="evidencia/"
local function path(s) return root.."piloto-"..s end
local function anim(n,w,h,ms)
  local s=Sprite(w,h,ColorMode.RGB)
  for i=2,n do s:newEmptyFrame() end
  for i=1,n do s.frames[i].duration=ms/1000 end
  return s
end
local function fill(s,layer,name,cols)
  local im=Image{fromFile=path(name..".png")}
  for i=1,#s.frames do
    local cell=Image(im,Rectangle(((i-1)%cols)*s.width,math.floor((i-1)/cols)*s.height,s.width,s.height))
    s:newCel(layer,i,cell,Point(0,0))
  end
end
local s=anim(20,160,144,40)
for i,name in ipairs({"costas","pernas","bracos","roupa","frente"}) do
  local l=i==1 and s.layers[1] or s:newLayer()
  l.name=name
  fill(s,l,"camada-"..name,20)
end
s:newTag(1,20).name="Caminhada SE"
s:saveAs(path("caminhada.aseprite"))
s:close()
s=app.open(path("caminhada.aseprite"))
assert(#s.frames==20 and #s.layers==5 and #s.tags==1 and math.abs(s.frames[1].duration-.04)<.001)
s:close()
for _,data in ipairs({{"passo",20,40},{"guarda",32,35},{"forte",44,25},{"pronto",20,40},{"costas",20,40},{"saque",16,50},{"ciclo",58,45},{"espada",24,20},{"arco",26,45},{"mira",26,45},{"defesa",32,35},{"pesado",44,25},{"esquiva",16,39},{"recuo",16,39},{"direita",16,39},{"esquerda",16,39}}) do
  local name,n,ms=table.unpack(data)
  local a=anim(n,640,388,ms)
  fill(a,a.layers[1],name.."-strip",5)
  -- GIF usa centésimos de segundo. Distribuir o arredondamento entre as poses.
  local function tick(i)
    if name=="ciclo" then
      if i<=16 then return math.floor(i*2.5+.5) end
      if i<=42 then return 40+math.floor((i-16)*58/26+.5) end
      return 98+math.floor((i-42)*2.5+.5)
    end
    return math.floor(i*ms/10+.5)
  end
  for i=1,n do a.frames[i].duration=(tick(i)-tick(i-1))/100 end
  if name~="passo" and name~="pronto" and name~="costas" then a.frames[n].duration=a.frames[n].duration+.4 end
  a:saveCopyAs(path(name..".gif"))
  a:close()
end
-- Mesmo rumo em quatro deslocamentos, cada célula usa o painel novo.
local board=anim(16,640,776,40)
local labels={"FRENTE","TRAS","ESQUERDA","DIREITA"}
local font={
 F="74644",R="65655",E="74647",N="57555",T="72222",A="25755",
 S="74217",Q="75573",U="55557",D="65556",I="72227"
}
for j,key in ipairs({"esquiva","recuo","esquerda","direita"}) do
 local strip=Image{fromFile=path(key.."-strip.png")}
 local layer=j==1 and board.layers[1] or board:newLayer()
 for i=0,15 do
  local im=Image(strip,Rectangle((i%5)*640+320,math.floor(i/5)*388,320,388))
  
  for y=0,45 do for x=0,319 do im:drawPixel(x,y,Color(20,40,41)) end end
  local label=labels[j]
  for k=1,#label do
    local glyph=font[label:sub(k,k)]
    for y=1,5 do for x=0,2 do
      if (tonumber(glyph:sub(y,y)) & (4 >> x))~=0 then
        local px=160-#label*6+12*(k-1)+3*x
        for a=0,2 do for b=0,2 do im:drawPixel(px+a,12+y*3+b,Color(243,202,132)) end end
      end
    end end
  end
  board:newCel(layer,i+1,im,Point(((j-1)%2)*320,math.floor((j-1)/2)*388))
 end
end
board.frames[16].duration=.45
board:saveCopyAs(path("quatro-esquivas.gif"))
board:close()
