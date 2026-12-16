// Vento estéreo filtrado. A mistura é posterior ao ganho do piano.
module.exports=function vento(pcm,rate,city){
 const n=pcm.length/4
 let seed=city?7723:1201,sum=0
 const noise=()=>((seed=seed*16807%2147483647)/1073741824-1)
 function air(){
  let low=0,mid=0,soft=0,hiss=0
  return (x,f)=>{
   low+=.021*(x-low)
   mid+=f*(x-mid)
   soft+=f*(mid-soft)
   hiss+=.26*(x-hiss)
   return soft-low+.13*(hiss-mid)
  }
 }
 const l=air(),r=air(),wind=new Float32Array(n*2)
 for(let i=0;i<n;i++){
  const t=i/rate
  const swell=.52+.19*Math.sin(.57*t+.8)+.15*Math.sin(1.07*t+.2)+.095*Math.sin(.215*t)
  const cutoff=.058+.083*swell+.014*Math.sin(1.61*t)
  const shared=noise(),pan=.19*Math.sin(.41*t)
  const v=swell*Math.min(1,i/(rate*.45),(n-i)/(rate*.85))
  const a=l(shared+.84*noise(),cutoff)*v*(1+pan)
  const b=r(shared+.84*noise(),cutoff)*v*(1-pan)
  wind[2*i]=a;wind[2*i+1]=b;sum+=a*a+b*b
 }
 const scale=32768*10**(-48/20)/Math.sqrt(sum/(2*n))
 for(let i=0;i<wind.length;i++){
  const s=pcm.readInt16LE(i*2)+Math.round(scale*wind[i])
  pcm.writeInt16LE(Math.min(32767,Math.max(-32768,s)),i*2)
 }
}
