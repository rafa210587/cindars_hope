-- Executar na pasta prototipo após node testes/piloto-protagonista.cjs --escudo.
for _,spec in ipairs({{"andar",20,40},{"bloquear",32,35},{"volta",20,40}}) do
  local name,n,ms=table.unpack(spec)
  local path="evidencia/piloto-escudo-"..name
  local strip=Image{fromFile=path..".png"}
  local sprite=Sprite(600,320,ColorMode.RGB)
  for i=0,n-1 do
    if i>0 then sprite:newEmptyFrame() end
    local image=Image(strip,Rectangle((i%4)*600,math.floor(i/4)*320,600,320))
    sprite:newCel(sprite.layers[1],i+1,image,Point(0,0))
    sprite.frames[i+1].duration=(math.floor((i+1)*ms/10)-math.floor(i*ms/10))/100
  end
  sprite:saveCopyAs(path..".gif")
  sprite:close()
  local check=app.open(path..".gif")
  assert(#check.frames==n)
  check:close()
end
