-- As pranchas são capturadas nos próprios painéis de elenco e companhia.
for _,job in ipairs({{'minerio',720,560,.135},{'passada',560,440,.044}}) do
  local id,w,h,delay=table.unpack(job)
  local src=Image{fromFile='evidencia/'..id..'-fases.png'}
  assert(src.width==4*w and src.height==5*h)
  local result=Sprite(w,h,ColorMode.RGB)
  for n=0,19 do
    if n>0 then result:newEmptyFrame() end
    local frame=Image(src,Rectangle(n%4*w,n//4*h,w,h))
    result:newCel(result.layers[1],n+1,frame,Point(0,0))
    result.frames[n+1].duration=delay
  end
  local filename='evidencia/'..id..'-revisao.gif'
  result:saveCopyAs(filename)
  result:close()
  local check=app.open(filename)
  assert(#check.frames==20)
  check:close()
end
