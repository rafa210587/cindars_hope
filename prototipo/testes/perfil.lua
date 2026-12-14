local board=Image(480*5,500*5,ColorMode.RGB)
for row,name in ipairs({'perfil','norte','diagonal','pesado','sul'}) do
  local path="evidencia/"..name.."-v9"
  local src=Image{fromFile=path..".png"}
  local sp=Sprite(480,500,ColorMode.RGB)
  for i=0,35 do
    if i>0 then sp:newEmptyFrame() end
    local img=Image(src,Rectangle(i%6*480,i//6*500,480,500))
    if name=='perfil' and i==0 then img:saveAs("evidencia/ombro-v9.png") end
    sp:newCel(sp.layers[1],i+1,img,Point(0,0))
    sp.frames[i+1].duration=.04
    local scale=row==4 and 1.7 or 1
    for k,n in ipairs({1,5,8,11,15}) do
      if math.floor(n*scale)==i then board:drawImage(img,Point((k-1)*480,(row-1)*500)) end
    end
  end
  sp:saveCopyAs(path..".gif")
  sp:close()
  local check=app.open(path..".gif")
  assert(#check.frames==36)
  check:close()
end
board:resize(1200,1250)
board:saveAs("evidencia/perfil-amostras.png")
