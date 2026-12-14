-- Executar na pasta prototipo após node testes/piloto-protagonista.cjs --forja
for _,spec in ipairs({{"armaduras",32,35},{"flechas",26,45},{"capas",20,40}}) do
  local name,n,ms=table.unpack(spec)
  local path="evidencia/piloto-"..name
  local strip=Image{fromFile=path.."-strip.png"}
  local sprite=Sprite(720,520,ColorMode.RGB)
  for i=0,n-1 do
    if i>0 then sprite:newEmptyFrame() end
    local image=Image(strip,Rectangle((i%4)*720,math.floor(i/4)*520,720,520))
    sprite:newCel(sprite.layers[1],i+1,image,Point(0,0))
    sprite.frames[i+1].duration=(math.floor((i+1)*ms/10)-math.floor(i*ms/10))/100
  end
  if name~="capas" then sprite.frames[n].duration=.38 end
  sprite:saveCopyAs(path..".gif")
  sprite:close()
  local check=app.open(path..".gif")
  assert(#check.frames==n)
  check:close()
end
