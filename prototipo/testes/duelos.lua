local board=Image(5*480,4*540,ColorMode.RGB)
local live=app.params["ativo"]=="sim"
if live then board=Image(5*480,540,ColorMode.RGB) end
for row=live and 4 or 0,live and 4 or 3 do
 local path='evidencia/duelo-'..row
 local src=Image{fromFile=path..'.png'}
 local sp=Sprite(480,540,ColorMode.RGB)
 local count=math.min(({56,56,56,104,104})[row+1],src.height//540*8)
 for i=0,count-1 do
  if i>0 then sp:newEmptyFrame() end
  local img=Image(src,Rectangle(i%8*480,i//8*540,480,540))
  sp:newCel(sp.layers[1],i+1,img,Point(0,0))
  sp.frames[i+1].duration=i==count-1 and .28 or .07
  for k,n in ipairs(live and {6,18,30,62,94} or row==3 and {12,19,35,54,72} or {8,10,32,36,40}) do
   if i==n then board:drawImage(img,Point((k-1)*480,(live and 0 or row)*540)) end
  end
 end
 sp:saveCopyAs(path..'.gif')
 sp:close()
 local check=app.open(path..'.gif')
 assert(#check.frames==count)
 check:close()
end
board:resize(1200,live and 270 or 1080)
board:saveAs(live and 'evidencia/duelo-ativo.png' or 'evidencia/duelos.png')
