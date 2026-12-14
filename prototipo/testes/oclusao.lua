local sheets={}
for i=1,2 do sheets[i]=Image{fromFile='evidencia/oclusao-v'..(i+8)..'.png'} end
local panel=Image(480*3,240*3,ColorMode.RGB)
local sp=Sprite(480,720,ColorMode.RGB)
for j=0,11 do
  if j>0 then sp:newEmptyFrame() end
  local img=Image(480,720,ColorMode.RGB)
  for row=0,2 do
    for i=1,2 do
      local k=j+row*12
      local frame=Image(sheets[i],Rectangle(k%6*240,k//6*240,240,240))
      img:drawImage(frame,Point((i-1)*240,row*240))
    end
  end
  sp:newCel(sp.layers[1],j+1,img,Point(0,0))
  sp.frames[j+1].duration=.11
  if j>=4 and j<=6 then panel:drawImage(img,Point((j-4)*480,0)) end
end
sp.frames[12].duration=.35
sp:saveCopyAs('evidencia/oclusao.gif')
sp:close()
local check=app.open('evidencia/oclusao.gif')
assert(#check.frames==12)
check:close()
panel:resize(960,480)
panel:saveAs('evidencia/oclusao.png')
