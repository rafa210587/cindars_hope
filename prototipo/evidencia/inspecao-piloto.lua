local s=app.open("arte/personagem.png")
local im=Image(400,78)
for i,r in ipairs({{132,1189,41},{476,1189,53},{861,1189,53},{1246,1189,50},{104,1267,50},{468,1267,38},{868,1267,38},{1108,1267,38}}) do
im:drawImage(Image(s.cels[1].image,Rectangle(r[1],r[2],r[3],72)),Point((i-1)*50,0))
end
im:resize(1600,312)
im:saveAs("evidencia/piloto-base.png")
