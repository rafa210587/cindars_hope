local proof=Image(1120,310*3,ColorMode.RGB)
for i,key in ipairs({'alaric','brumdar','sylveth','liora','formacao'}) do
  local src=Image{fromFile='evidencia/companhia-'..(i-1)..'.png'}
  local result=Sprite(560,310,ColorMode.RGB)
  for j=0,159 do
    if j>0 then result:newEmptyFrame() end
    local frame=Image(src,Rectangle(j%8*560,j//8*310,560,310))
    result:newCel(result.layers[1],j+1,frame,Point(0,0))
    result.frames[j+1].duration=.05
    if j==104 then proof:drawImage(frame,Point((i-1)%2*560,(i-1)//2*310)) end
    if i==5 and j==22 then proof:drawImage(frame,Point(560,620)) end
  end
  local file='evidencia/companhia-'..key..'.gif'
  result:saveCopyAs(file)
  result:close()
  local check=app.open(file)
  assert(#check.frames==160)
  check:close()
end
proof:saveAs('evidencia/companhia-final.png')
