local board=Image(1920,1980,ColorMode.RGB)
for row,name in ipairs({'lanca','grande','machado'}) do
  local path='evidencia/armas-'..name..'-v12'
  local src=Image{fromFile=path..'.png'}
  local sp=Sprite(480,660,ColorMode.RGB)
  for i=0,35 do
    if i>0 then sp:newEmptyFrame() end
    local img=Image(src,Rectangle(i%6*480,i//6*660,480,660))
    sp:newCel(sp.layers[1],i+1,img,Point(0,0))
    sp.frames[i+1].duration=.045
    for k,n in ipairs({6,12,16,23}) do
      if n==i then board:drawImage(img,Point((k-1)*480,(row-1)*660)) end
    end
  end
  sp.frames[36].duration=.28
  sp:saveCopyAs(path..'.gif')
  sp:close()
  local check=app.open(path..'.gif')
  assert(#check.frames==36)
  check:close()
end
board:resize(960,990)
board:saveAs('evidencia/armas-v12.png')
