// Objetos de ofício sobre uma pequena prateleira presa à divisória. A parede é o único obstáculo.
(()=>{
  'use strict';
  const colors={x:'#301b20',w:'#7b4024',a:'#c07536',h:'#ffcf78',s:'#f8e7b6',d:'#50302a',g:'#58824a',l:'#aad656',r:'#b43d3a',p:'#ff8d61',b:'#427080',c:'#97d8db',m:'#8b799f'};
  const shapes={
    pitcher:'..xxxxxx..../..xscbbx..../...xcbxxxx../..xsccxbxbx./.xscccbbx.x./xsccccbbxx../xcccccbbbx../xbhhhhhbbx../.xbbbbbbx.../..xxxxxx....',
    loaves:'....xxx....../..xxhhaxxxx../.xhashaxhhax./xahashaxshhax/xahaahaxashax/xwwwwwwwwwwwx/.xahahaahahx./..xwwwwwwwx../...xxxxxxx...',
    mint:'..lg.....ll../..glg..llg.../.g.gglgg..lg./.lgg.glgggg../..xxxxxxxxx../.xshhhhhhhsx./..xrpppprrx../..xrrrwwwrx../...xxxxxxx...',
    candles:'.....xxxx..../.xxx.xssx..../.xsx.xssxxxx./.xsx.xhsxxsx./.xsx.xhsxxsx./.xhx.xhhxxhx./xxxxxxxxxxxxx/.xahhhhhhhax./..xxxxxxxxx..',
    tool:'..xxxxx..../.xscccxxx../.xcbbbcbbx./.xxxxxwxx../....xax..../....xax..../...xahx..../...xawx..../...xwx...../...xxx.....',
    ring:'...xxxxx.../..xhsshhx../.xahxxxhax./.xhx...xwx./.xax...xax./.xwaxxxahx./..xwahhax../...xxxxx...',
    scroll:'xxxxxxxxxxx/xhssssssshx/xxhhhhhhhxx/.xswwwhhsx./.xshhhwhsx./.xswwhhhsx./.xshhhrrsx./xxahhprraxx/xhhhhhhhaax/xxxxxxxxxxx',
    book:'...xxxxxxxx/..xhhhhhhwx/.xssssssshx/xxxxxxxxxxx/xprrrrrrrwx/xrrhhrrrrwx/xrrhahrhrwx/xrrhhrrrrwx/xrrrrrrrdxx/xxxxxxxxxx.',
    bag:'...xwxxax.../...xaahwx.../....xrrx..../...xhhawx.../..xhshhawx../.xhshrrhawx./.xhhrrrrhwx./.xahhrrhawx./.xwaaaawwwx./..xxxxxxxx..',
    bowl:'..xxxxxxxxx../.xahhhhhhhax./xhswwwwwwwshx/xscccccccccbx/.xbccsssscbx./..xbbbbbbbx../...xwwwwwx.../...xxxxxxx...',
    boot:'.xxxxxx..../.xahhawx.../.xwwwwwx.../..xahawx.../..xawwwx.../..xrawwxx../.xawwahhax./.xwwwwwwwx./.xdddddddx./.xxxxxxxxx.',
    flower:'..xrx..xpx../.xrprxxrprx./..xrxlgxrx../.lg.xgx.glx./..lgxglgg.../...xgggx..../.xxxxxxxxxx./.xhhhhaaaax./..xarrawwx../..xwaawwwx../...xxxxxx...',
    bread:'....xxxxxx..../..xxshhshhxx../.xhhwhaawhahx./xhshhawhhahhax/xhaahhhhaaawwx/.xwaaaaawwwwx./..xxxxxxxxxx..',
    bottle:'...xxxxx.../...xahwx.../..xcccccx../...xsbbx.../...xcbbx.../..xscbbbx../.xscbbbbbx./.xclllllbx./.xblggggbx./..xxxxxxx..',
    wood:'..xxxxxxxxxx./.xhahahhaawx./.xawwaaaawwx./.xxxxxxxxxxx./....xwwx...../..xxxxxxxxxx./.xhhahhhawwx./.xwwaaaawwwx./.xxxxxxxxxx..',
    metal:'....xxxxxxxx../...xscscsccbx./..xsccbbbbbbx./.xxxxxxxxxxxx./xscscxscscscbx/xccbbxcbbbbbbx/xxxxxxxxxxxxxx',
    cloth:'..xxxxxxxxxx./.xccccccccbx./xscbbhhbbbbx./.xxxxxxxxxx../..xshhhhhhhx./.xxxxxxxxxxx./xsprrrphhrrx./xhhrrrrrrwwx./.xxxxxxxxxx..',
    box:'.xxxxxxxxxxx./xahhhhhhhhawx/xawwwwwwwwwax/xxxxxhshxxxxx/xawwwhxhwwwax/xahwwxxxwawax/xwwwwwwwwwwwx/xxxxxxxxxxxxx',
    key:'.........xxx../........xhahx./.xxxxxxxxhxhx./xshhhhhhhahhx./.xaxaxxxxwax../.xxx.x...xx...',
    coin:'....xxxxxxx../...xshhhhaax./...xaaaaaawx./.xxxxxxxhhax./xshhhhaaxawx./xaaaaaawxhhx./xhhhaaawxwwx./.xxxxxxxxxx..',
    bell:'.....xxx...../....xhhax..../...xhshaax.../...xhhhawx.../..xhshhaawx../..xahhhawwx../.xahhhhhhaax./.xxxxxxxxxxx./.....xax...../.....xxx.....',
    candle:'.....p...../....php..../....psp..../.....w...../....xsx..../....xhx..../....xsx..../....xax..../.xxxxxxxxx./.xhhhhhhax./..xwwwwwx../...xxxxx...',
    feather:'........xxx../......xxscx../.....xssccx../....xscbxx.../...xscccx..../..xssbxx...../..xcbx......./.xxx..xxxxx../.x...xccccbx./x....xbbbbbx./.....xxxxxxx.',
    map:'...xxx...xxx./xxxhhsxxxhsxx/xshgbshhsgghx/xshgcbshhbghx/xshrhbchhcbhx/xshhhshbbshhx/xhhxxxsrrhxxx/xxx...xxxx...',
    letter:'xxxxxxxxxxxxx/xsshhhhhhhhsx/xwsshshhhsswx/xhhwwhrhwwhhx/xhhhsrrrshhhx/xhsshhrrhssax/xhhsshhsshahx/xxxxxxxxxxxxx',
    spoon:'......xxx../.....xsccx./.....xcbbx./....xbxxx../...xbx...../..xcx....../.xcx......./xbx......../xx.........',
    fish:'....xxxxx..../x..xscccbxx../xcxscccxccbx./xbbbbbbbbbbbx/xbxhhhccchxx./x..xxxxxxx...',
    basket:'....xxxxx..../...xahhhax.../..xax...xax../..xwx.grxwx../.xxrrglrrgxx./xhhhhhhhhhhhx/xawawawawawax/.xahahahahax./.xwawawawawx./..xwwwwwwwx../...xxxxxxx...'
  };
  const slots={
    House_Bakery:[['loaves',854],['batch',500]],
    House_Blacksmith:[['beam',990],['stamp',855]],
    House_AnimalYard:[['tracks',678]],
    House_Tannery:[['leather',854]],
    House_Registry:[['hours',921],['receipt',1080]],
    House_AlchemyLab:[['tide',852]],
    House_Temple:[['vigil',733],['tibbet',814]],
    House_Chamber:[['minutes',563],['patrol',941]],
    House_Tovin:[['notice',596],['carbon',865]],
    House_Inn:[['tables',503],['supper',690],['measure',545],['liora',776]],
    House_GateKeeper:[['brace',677],['knock',584],['reflection',631]],
    House_Residential_3:[['coat',679],['ribbon',855]],
    House_Archive:[['margin',894],['atlas',856],['markers',1026]],
    House_MarketHall:[['ford',748],['bloom',788]],
    House_Fishery:[['post',707]],
    House_Pip:[['pip',966]]
  };
  const city=globalThis.RepercussoesCidade||require('./repercussoes-cidade.js');
  const rows=Object.fromEntries(city.arcs.map(row=>[row.key,row]));
  const displays={
    House_Bakery:[615,'loaves',967,'bowl'],
    House_Inn:[740,'mint',503,'pitcher'],
    House_Temple:[565,'candles',885,'pitcher']
  };
  function items(s){
    const result=[];
    for(const [key,x] of slots[s.house]||[]){
      const row=rows[key],answer=row&&city.outcome(s,row);
      const shape=row?row.objects[answer]:city.keepsake(s,key)?.shape;
      if(shape)result.push({key,x,shape,variant:answer?Object.keys(row.objects).indexOf(answer):0});
    }
    const display=displays[s.house],district=globalThis.BairrosBrasa;
    if(display&&district){
      const [x,shape,waterX,waterShape]=display;
      if(district.summer(s))result.push({key:'brasa',x,shape,variant:0});
      if(district.wet(s)&&!result.some(o=>o.x===waterX))result.push({key:'agua',x:waterX,shape:waterShape,variant:2});
    }
    return result;
  }
  function draw(g,geo,wall,objects){
    if(!objects.length||wall.top!=null)return;
    for(const {x,shape,variant} of objects){
      if(x<wall.x1+18||x>wall.x2-18||wall.y!==Math.max(...geo.walls.filter(w=>w.top==null).map(w=>w.y)))continue;
      g.save();globalThis.ProjecaoInteriores?.planta(geo)?.parede(g,wall.y);
      g.translate(x,wall.y-9);
      const bar=(c,x,y,w,h)=>{g.fillStyle=colors[c];g.fillRect(x,y,w,h);};
      bar('x',-17,0,34,4);bar('w',-16,1,32,2);bar('a',-15,0,30,1);
      for(const side of [-12,10])bar('d',side,4,3,2);
      bar(['h','r','c','g','m','p'][variant],-4,1,8,2);
      const rows=shapes[shape].split('/');
      rows.forEach((row,i)=>{for(let j=0;j<row.length;j++)if(row[j]!=='.')bar(row[j],2*j-row.length,(i-rows.length)*2,2,2);});
      g.restore();
    }
  }
  const api={items,draw,shapes,slots};
  globalThis.ObjetosMoradores=api;
  if(typeof module!=='undefined')module.exports=api;
})();
