-- in, out, dirs "0,5", from,to(1-16), scale, x,y,w,h
local p=app.params
local im=assert(Image{fromFile=p["in"]})
local z=tonumber(p.scale or 3)
local x,y,w,h=tonumber(p.x or 40),tonumber(p.y or 52),tonumber(p.w or 80),tonumber(p.h or 88)
local a,b=tonumber(p.from or 1),tonumber(p.to or 16)
local per=tonumber(p.per or 8)
local ds={} for d in p.dirs:gmatch("%d+") do ds[#ds+1]=tonumber(d) end
local rows=math.ceil((b-a+1)/per)
local out=Image(w*z*per,h*z*rows*#ds)
out:clear(app.pixelColor.rgba(84,96,100,255))
for i,d in ipairs(ds) do for j=a,b do
  local ox=((j-a)%per)*w*z; local oy=((i-1)*rows+(j-a)//per)*h*z
  for yy=0,h-1 do for xx=0,w-1 do
    local c=im:getPixel(160*(j-1)+x+xx,160*d+y+yy)
    local A=app.pixelColor.rgbaA(c)
    if A>0 then
      local pc=app.pixelColor
      local function m(v,g) return (v*A+g*(255-A))//255 end
      c=pc.rgba(m(pc.rgbaR(c),84),m(pc.rgbaG(c),96),m(pc.rgbaB(c),100),255)
      for v=0,z-1 do for u=0,z-1 do out:drawPixel(ox+xx*z+u,oy+yy*z+v,c) end end
    end
  end end
  for v=0,h*z-1 do out:drawPixel(ox,oy+v,app.pixelColor.rgba(20,20,20,255)) end
end end
out:saveAs(p.out)

