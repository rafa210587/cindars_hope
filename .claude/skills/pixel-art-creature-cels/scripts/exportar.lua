-- Aseprite 1.3. Exporta apenas as camadas visíveis, em um destino novo.
local input=assert(app.params.input,"Informe input")
local output=assert(app.params.output,"Informe output")
assert(app.fs.fileExtension(output):lower()=="png" and not app.fs.isFile(output),"Use um PNG inédito")
local doc=assert(app.open(input),"Não foi possível abrir a fonte")
assert(doc.width==160 and doc.height==160 and #doc.frames==128 and #doc.tags==8,"Formato incompatível")
assert(doc.layers[1].name=="Original" and not doc.layers[1].isVisible,"Oculte a referência original")
local out=Image(2560,1280,ColorMode.RGB)
for d,dir in ipairs({"L","SE","S","SO","O","NO","N","NE"}) do
  local start=(d-1)*16
  local found=false
  for k=1,#doc.tags do
    local tag=doc.tags[k]
    if tag.fromFrame.frameNumber==start+1 and tag.toFrame.frameNumber==start+16 and tag.name:match("%S+$")==dir then found=true end
  end
  assert(found,"Etiqueta inválida em "..dir)
  for j=1,16 do
    local pose=Image(160,160,ColorMode.RGB)
    pose:drawSprite(doc,start+j)
    assert(not pose:isEmpty(),"Pose vazia em "..dir.." "..j)
    out:drawImage(pose,Point(160*(j-1),160*(d-1)))
  end
end
out:saveAs(output)
assert(app.fs.isFile(output),"Falha ao exportar")
doc:close()
print("OK",output)
