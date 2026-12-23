-- Compara folha candidata com a v9. Parâmetros a (v9), b (candidata), dirs.
local p,pc=app.params,app.pixelColor
local a,b=assert(Image{fromFile=p.a}),assert(Image{fromFile=p.b})
assert(b.width==2560 and b.height==1280,"tamanho")
local on={} for d in p.dirs:gmatch("%d+") do on[tonumber(d)]=true end
local colors={}
for it in a:pixels() do local c=it();if pc.rgbaA(c)>0 then colors[c]=true end end
local bad=0
for d=0,7 do
  local seen,distinct={},0
  for j=1,16 do
    local dif,islands,new,soft,edge,n=0,0,0,0,0,0
    local grid,key={}, {}
    for y=0,159 do for x=0,159 do
      local u,v=a:getPixel(160*(j-1)+x,160*d+y),b:getPixel(160*(j-1)+x,160*d+y)
      local au,av=pc.rgbaA(u),pc.rgbaA(v)
      if u~=v and (au>0 or av>0) then dif=dif+1 end
      if av>0 then
        n=n+1;key[#key+1]=x..","..y..","..v
        if not colors[v] then new=new+1 end
        if av<255 then soft=soft+1 end
        if x==0 or y==0 or x==159 or y==159 then edge=edge+1 end
        if av>100 then grid[y*160+x]=true end
      end
    end end
    local k=table.concat(key,";");if not seen[k] then seen[k]=true;distinct=distinct+1 end
    if on[d] then
      local sizes={}
      for q in pairs(grid) do if grid[q] then
        local st={q};grid[q]=false;local s=0
        while #st>0 do local r=table.remove(st);s=s+1
          for _,o in ipairs{-161,-160,-159,-1,1,159,160,161} do if grid[r+o] then grid[r+o]=false;st[#st+1]=r+o end end
        end
        sizes[#sizes+1]=s
      end end
      table.sort(sizes,function(x,y) return x>y end);table.remove(sizes,1)
      print(string.format("d%d q%02d dif=%d px=%d ilhas=[%s] cores_novas=%d parcial=%d borda=%d",d,j,dif,n,table.concat(sizes,","),new,soft,edge))
      if (j==1 or j==9 or j==16) and dif>0 then bad=bad+1;print("  FALHA ancora") end
      if edge>0 or #sizes>0 then bad=bad+1;print("  FALHA borda/ilha") end
    elseif dif>0 then bad=bad+1;print("FALHA fora do escopo",d,j,dif) end
  end
  if on[d] then print("poses distintas d"..d,distinct);if distinct<16 then bad=bad+1 end end
end
print(bad==0 and "PASS" or "FALHAS "..bad)
