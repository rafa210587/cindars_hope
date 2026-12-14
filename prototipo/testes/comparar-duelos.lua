local glyphs={A={14,17,17,31,17,17,17},N={17,25,25,21,19,19,17},T={31,4,4,4,4,4,4},E={31,16,16,30,16,16,31},S={15,16,16,14,1,1,30},G={14,17,16,23,17,17,14},O={14,17,17,17,17,17,14},R={30,17,17,30,20,18,17}}
local function title(img,x,str,col)
 for idx=1,#str do
  local glyph=glyphs[str:sub(idx,idx)]
  for y,v in ipairs(glyph) do for u=0,4 do
   if v & (16 >> u) ~= 0 then for a=0,2 do for b=0,2 do img:drawPixel(x+(idx-1)*18+u*3+a,6+(y-1)*3+b,col) end end end
  end end
 end
end
for k=0,4 do
 local path='evidencia/duelo-'..k
 local a=app.open('evidencia/antes-duelo-'..k..'.gif')
 local b=app.open(path..'.gif')
 assert(#a.frames==#b.frames)
 local sp=Sprite(964,574,ColorMode.RGB)
 local header=Image(964,574,ColorMode.RGB)
 header:clear(Color{r=15,g=25,b=26})
 title(header,196,'ANTES',Color{r=241,g=214,b=167})
 title(header,680,'AGORA',Color{r=142,g=232,b=201})
 for i=1,#a.frames do
  if i>1 then sp:newEmptyFrame() end
  local img=Image(header)
  img:drawSprite(a,i,Point(0,34))
  img:drawSprite(b,i,Point(484,34))
  sp:newCel(sp.layers[1],i,img,Point(0,0))
  sp.frames[i].duration=b.frames[i].duration
 end
 local file=path..'-comparado.gif'
 sp:saveCopyAs(file)
 if k==2 then sp.cels[10].image:saveAs('evidencia/comparado-prova.png') end
 sp:close()
 local check=app.open(file)
 assert(#check.frames==#a.frames)
 check:close();a:close();b:close()
end
