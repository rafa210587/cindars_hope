/* Mãos desenhadas no atlas, em pixels nativos a partir das solas. */
(() => {
  'use strict';
  const height=66, columns=12, width=96, cellHeight=88;
  const grips={
    right:[[-4,-29,-6,-30],[3,-25,0,-28],[11,-29,8,-31],[17,-35,14,-36],[22,-39,11,-39],[24,-42,6,-42],[25,-43,1,-43],[25,-43,0,-43],[26,-43,-9,-44],[24,-41,-12,-41],[14,-31,-6,-32],[-3,-29,-5,-30]],
    downright:[[-6,-31,-1,-32],[-1,-24,2,-27],[5,-25,6,-28],[10,-29,8,-30],[13,-31,6,-35],[16,-32,3,-40],[16,-33,-1,-43],[16,-33,-1,-43],[17,-32,-8,-48],[16,-31,-9,-47],[8,-26,-2,-34],[-5,-31,-1,-32]],
    down:[[-4,-33,4,-32],[-4,-25,3,-26],[-4,-25,0,-26],[-3,-27,-2,-29],[-3,-28,-2,-34],[-2,-29,-2,-39],[-2,-29,-2,-43],[-2,-29,-2,-44],[-2,-29,-2,-50],[-2,-28,-1,-49],[-3,-25,3,-34],[-4,-33,4,-31]],
    downleft:[[0,-34,7,-29],[-5,-27,2,-25],[-11,-28,-6,-28],[-14,-31,-11,-32],[-18,-33,-9,-36],[-18,-34,-6,-41],[-19,-34,-2,-44],[-19,-34,-1,-45],[-20,-34,5,-50],[-18,-33,8,-47],[-12,-28,6,-31],[-1,-34,6,-28]],
    left:[[4,-33,6,-26],[-3,-29,0,-24],[-11,-33,-8,-31],[-17,-39,-14,-38],[-22,-43,-11,-41],[-24,-44,-6,-44],[-25,-45,-1,-45],[-25,-45,0,-45],[-26,-45,9,-46],[-24,-43,12,-43],[-14,-35,6,-28],[3,-33,5,-26]],
    upleft:[[6,-31,1,-24],[1,-30,-2,-25],[-5,-37,-6,-34],[-10,-45,-8,-44],[-13,-51,-6,-45],[-16,-54,-3,-46],[-16,-55,1,-45],[-16,-55,1,-45],[-17,-56,8,-42],[-16,-53,9,-37],[-8,-40,2,-26],[5,-31,1,-24]],
    up:[[4,-29,-4,-24],[4,-29,-3,-26],[4,-37,0,-36],[3,-47,2,-45],[3,-54,2,-46],[2,-57,2,-47],[2,-59,2,-45],[2,-59,2,-44],[2,-59,2,-40],[2,-56,1,-35],[3,-41,-3,-26],[4,-29,-4,-25]],
    upright:[[0,-28,-7,-27],[5,-27,-2,-27],[11,-34,6,-34],[14,-43,11,-42],[18,-49,9,-44],[18,-52,6,-45],[19,-54,2,-44],[19,-54,1,-43],[20,-54,-5,-40],[18,-51,-8,-37],[12,-38,-6,-29],[1,-28,-6,-28]],
  };
  const phases=['reach','lift','raise','nock','pull','draw','anchor','hold','release','follow','lower','rest'];
  const tension=[0,0,0,.03,.25,.58,.90,1,0,0,0,0];
  function hands(dir,frame,mark=false){
    const [x,y,sx,sy]=grips[dir][frame];
    return {grip:[x,y],nock:[sx,sy],phase:phases[frame],tension:tension[frame],
      attached:!mark&&frame>=3&&frame<=7};
  }
  function release(dir){return hands(dir,7);}
  function frameAt(t,releaseAt,mark){
    if(t<=releaseAt){
      const progress=t/releaseAt,thresholds=[.10,.24,.38,.52,.67,.81,.93];
      const frame=thresholds.findIndex(at=>progress<at);return frame<0?7:frame;
    }
    const after=(t-releaseAt)/(1-releaseAt);
    if(mark&&after<.48)return 7;
    return after<.15?8:after<.48?9:after<.82?10:11;
  }
  function install(atlas){
    Object.keys(grips).forEach((dir,row)=>{
      atlas['archery/'+dir]={height,sheet:'arco',authored:true,
        frames:Array.from({length:columns},(_,i)=>[i*width,row*cellHeight,width,cellHeight,48,76])};
    });
  }
  const api={height,hands,release,frameAt,install};
  globalThis.ArcoCorpo=api;if(typeof module!=='undefined')module.exports=api;
})();
