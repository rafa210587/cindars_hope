-- Rodar na pasta prototipo após o teste --maos
for _,spec in ipairs({{"montante",1260},{"machada",1180},{"martelo",1380},{"haste",940},{"cajado",1340},{"par",590},{"corrente",1280},{"centelhas",1100}}) do
  local tag,ms=table.unpack(spec)
  local path="evidencia/piloto-"..tag
  local width,height,cols=600,360,6
  if tag=="centelhas" then width,height,cols=800,260,4 end
  local strip=Image{fromFile=path.."-strip.png"}
  local sprite=Sprite(width,height,ColorMode.RGB)
  local function tick(i) return math.floor(i*ms/440+.5) end
  local step=tag=="par" and 2 or 1
  for i=0,43,step do
    if i>0 then sprite:newEmptyFrame() end
    local image=Image(strip,Rectangle((i%cols)*width,math.floor(i/cols)*height,width,height))
    sprite:newCel(sprite.layers[1],i//step+1,image,Point(0,0))
    sprite.frames[i//step+1].duration=(tick(i+step)-tick(i))/100
  end
  sprite.frames[44//step].duration=.35
  sprite:saveCopyAs(path..".gif")
  sprite:close()
  local check=app.open(path..".gif")
  assert(#check.frames==44//step)
  check:close()
end
