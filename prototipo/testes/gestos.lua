-- Depois de node testes/piloto-protagonista.cjs --jogo --gestos
local board=Image(480*4,460*7,ColorMode.RGB)
for row,name in ipairs({'postura','campo','trabalho','magia','especial','reacao','pronta'}) do
  local path="evidencia/gestos-"..name
  local src=Image{fromFile=path.."-strip.png"}
  local sp=Sprite(480,460,ColorMode.RGB)
  for i=0,29 do
    if i>0 then sp:newEmptyFrame() end
    local img=Image(src,Rectangle(i%5*480,i//5*460,480,460))
    sp:newCel(sp.layers[1],i+1,img,Point(0,0))
    sp.frames[i+1].duration=.04
    for k,n in ipairs({2,6,12,20}) do
      if n==i then board:drawImage(img,Point((k-1)*480,(row-1)*460)) end
    end
  end
  sp:saveCopyAs(path..".gif")
  sp:close()
  local check=app.open(path..".gif")
  assert(#check.frames==30 and math.abs(check.frames[12].duration-.04)<.001)
  check:close()
end
board:resize(960,1610)
board:saveAs("evidencia/gestos-painel.png")
