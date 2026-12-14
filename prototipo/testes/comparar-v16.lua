-- Comparação vertical para leitura no celular. Manter a última pose de quem terminou primeiro.
for _,d in ipairs({20,30,45,50}) do
  local path='evidencia/batalha-v'
  local a=app.open(path..'15-'..d..'.gif')
  local b=app.open(path..'16-'..d..'.gif')
  local result=Sprite(512,608,ColorMode.RGB)
  local labels={A={'010','101','111','101','101'},N={'1001','1101','1011','1001','1001'},T={'111','010','010','010','010'},E={'111','100','110','100','111'},S={'111','100','111','001','111'},D={'110','101','101','101','110'},P={'110','101','110','100','100'},O={'111','101','101','101','111'},I={'111','010','010','010','111'}}
  local function title(im,y,str,color)
    local x=12

    for j=1,#str do
      local glyph=labels[str:sub(j,j)]
      for l,row in ipairs(glyph) do
        for col=1,#row do
          if row:sub(col,col)=='1' then
            for r=0,2 do for t=0,2 do im:drawPixel(x+3*(col-1)+r,y+10+(l-1)*3+t,color) end end
          end
        end
      end
      x=x+3*(#glyph[1]+1)
    end
  end
  for i=1,math.max(#a.frames,#b.frames) do
    if i>1 then result:newEmptyFrame() end
    local img=Image(512,608,ColorMode.RGB)
    img:clear(app.pixelColor.rgba(12,22,24,255))
    for k,s in ipairs({a,b}) do
      local y=(k-1)*308
      img:drawSprite(s,math.min(i,#s.frames),Point(0,y))
      local cover=Image(334,34,ColorMode.RGB)
      cover:clear(app.pixelColor.rgba(20,40,36,255))
      img:drawImage(cover,Point(0,y))
      title(img,y,k==1 and 'ANTES' or 'DEPOIS',k==1 and app.pixelColor.rgba(255,210,145,255) or app.pixelColor.rgba(145,245,208,255))
    end
    result:newCel(result.layers[1],i,img,Point(0,0))
    result.frames[i].duration=.06
  end
  result.frames[#result.frames].duration=.5
  local file='evidencia/dupla-v16-'..d..'.gif'
  result:saveCopyAs(file)
  local check=app.open(file)
  assert(#check.frames==#result.frames)
  if d==30 then local preview=Image(512,608,ColorMode.RGB);preview:drawSprite(check,21);preview:saveAs('evidencia/dupla-v16-preview.png') end
  check:close()
  result:close()
  a:close()
  b:close()
end
