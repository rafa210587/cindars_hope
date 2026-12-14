local board=Image(1120,5*220,ColorMode.RGB)
for i=0,4 do
  local src=Image{fromFile="evidencia/companhia-teste-"..i..".png"}
  for k,n in ipairs({0,1,2,6}) do
    local x=i==4 and 110 or k==1 and 0 or 280
    board:drawImage(Image(src,Rectangle(n*560+x,46,280,220)),Point((k-1)*280,i*220))
  end
end
board:saveAs("evidencia/companhia-prova.png")
