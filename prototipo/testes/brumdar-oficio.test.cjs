'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const palco=require('./palco-elenco.cjs');
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test('Brumdar conserva o corpo e o alcance das mãos durante o ofício',()=>{
  const {HabitantesAnimados:H,Manequim:M,paint,draws}=palco();
  const render=M.paint;
  let pose;
  M.paint=(ctx,a,sheet,p,options,work,art)=>{
    pose=M.rig(p,Math.floor(a.frame/5),a.flip,work);
    render(ctx,a,sheet,p,options,work,art);
  };
  for(const activity of ['craft','examine'])for(let i=0;i<8;i++){
    const dir=i*Math.PI/4;
    let previous;
    // Inclui o retorno ao início do ciclo. Um pixel de folga na projeção.
    for(let n=0;n<=120;n++){
      const t=n*H.period(activity)/120;
      const a=H.body('npc_brumdar','npc',{x:0,y:0,dx:Math.cos(dir),dy:Math.sin(dir),
        moving:false,distance:0,sinceStop:t},40,t);
      a.activity=activity;
      pose=null;
      draws.length=0;
      H.draw(paint,a,url=>url);
      const sample=activity+' rumo '+i+' fase '+n;
      assert.ok(pose,sample);
      assert.equal(draws.filter(([src])=>src==='arte/habitantes/oficios.png').length,1,sample);
      if(activity==='craft')assert.equal(pose.limbs.filter(l=>l.hammer).length,1,sample);
      else for(const j of [0,1])
        assert.equal(pose.limbs[0].hand[j]+pose.limbs[1].hand[j],2*pose.ore[j],sample);
      for(const [side,l] of pose.limbs.entries()){
        assert.ok(distance(l.shoulder,l.hand)<=27,sample);
        if(previous)for(const joint of ['elbow','hand'])
          assert.ok(distance(l[joint],previous.limbs[side][joint])<=3,sample);
      }
      previous=pose;
    }
  }
});
