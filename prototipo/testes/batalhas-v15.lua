local board=Image(512*4,300*6,ColorMode.RGB)
for row,depth in ipairs({20,30,45,50,60,100}) do
  local path='evidencia/batalha-v15-'..depth
  local src=Image{fromFile=path..'.png'}
  local count=128
  while count>1 and src:getPixel((count-1)%8*512,(count-1)//8*300)==0 do count=count-1 end
  local sp=Sprite(512,300,ColorMode.RGB)
  for i=0,count-1 do
    if i>0 then sp:newEmptyFrame() end
    local img=Image(src,Rectangle(i%8*512,i//8*300,512,300))
    sp:newCel(sp.layers[1],i+1,img,Point(0,0))
    sp.frames[i+1].duration=i==count-1 and .30 or .06
    for k,n in ipairs({1,count//4,count//2,(count*3)//4}) do
      if i==n then board:drawImage(img,Point((k-1)*512,(row-1)*300)) end
    end
  end
  sp:saveCopyAs(path..'.gif')
  sp:close()
  local check=app.open(path..'.gif')
  assert(#check.frames==count)
  check:close()
end
board:resize(1280,1125)
board:saveAs('evidencia/batalhas-v15.png')
