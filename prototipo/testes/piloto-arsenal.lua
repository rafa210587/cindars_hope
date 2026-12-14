-- Rodar após node testes/piloto-protagonista.cjs --arsenal, na pasta prototipo.
for _,name in ipairs({"laminas","impacto","distancia","punho"}) do
  local wrist=name=="punho"
  local w,h,n,cols=720,480,64,8
  if wrist then w,h,n,cols=640,388,24,6 end
  local path="evidencia/piloto-"..name
  local strip=Image{fromFile=path.."-strip.png"}
  local sprite=Sprite(w,h,ColorMode.RGB)
  for i=0,n-1 do
    if i>0 then sprite:newEmptyFrame() end
    local image=Image(strip,Rectangle((i%cols)*w,math.floor(i/cols)*h,w,h))
    sprite:newCel(sprite.layers[1],i+1,image,Point(0,0))
    sprite.frames[i+1].duration=wrist and .04 or .05
  end
  if wrist then sprite.frames[n].duration=.42 end
  sprite:saveCopyAs(path..".gif")
  sprite:close()
  local check=app.open(path..".gif")
  assert(#check.frames==n)
  check:close()
end
