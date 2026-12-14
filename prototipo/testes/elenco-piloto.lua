local board=Image(96*6,96*6,ColorMode.RGB)
board:clear(app.pixelColor.rgba(80,106,104,255))
for i,key in ipairs({'alaric','brumdar','savra','zrix','liora','sylveth'}) do
 local src=Image{fromFile='arte/habitantes/npc_'..key..'.png'}
 for row=0,4 do board:drawImage(Image(src,Rectangle(0,row*96,96,96)),Point(row*96,(i-1)*96)) end
end
board:resize(1152,1152)
board:saveAs('evidencia/elenco-piloto.png')
