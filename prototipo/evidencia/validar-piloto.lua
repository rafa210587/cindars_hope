for _,name in ipairs({"passo","espada","arco","defesa","pesado","esquiva","caminhada"}) do
 local s=app.open("evidencia/piloto-"..name..(name=="caminhada" and ".aseprite" or ".gif"))
 local sum=0
 for _,f in ipairs(s.frames) do sum=sum+f.duration end
 print(name,#s.frames,#s.layers,sum)
 s:close()
end
