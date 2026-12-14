local out=app.params.out
local prefix=app.params.dir.."/"
local s=Sprite(48,48,ColorMode.RGB)
for i=2,90 do s:newEmptyFrame() end
local keys={"antes","cauda","patas","tronco","cabeca","orelhas","expressao"}
local labels={"Referência anterior","Cauda anelada","Apoios e jarretes","Tronco rajado e peito","Cabeça e focinho","Orelhas","Olhos e nariz"}
for k,key in ipairs(keys) do
 local l=k==1 and s.layers[1] or s:newLayer()
 l.name=labels[k]
 local a=Image{fromFile=prefix..key..".png"}
 for i=1,90 do
  local im=Image(48,48,ColorMode.RGB)
  im:drawImage(a,Point(-((i-1)%18)*48,-math.floor((i-1)/18)*48))
  s:newCel(l,i,im)
 end
 l.isVisible=k>1
end
local angles={"Frente","Frente 3-4","Perfil","Costas 3-4","Costas"}
for r=0,4 do
 local modes={{1,8,"Passo"},{9,14,"Repouso"},{15,18,"Levantar"}}
 for _,d in ipairs(modes) do
  local tag=s:newTag(s.frames[r*18+d[1]],s.frames[r*18+d[2]])
  tag.name=angles[r+1].." - "..d[3]
 end
end
for i,f in ipairs(s.frames) do f.duration=(i-1)%18<8 and .085 or .125 end
s:saveAs(out)
