"""Gera a máscara de seleção de cada imagem, inclusive ao abrir via file://."""
import base64
import json
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parents[2]


def gerar():
    catalogo=json.loads(subprocess.check_output(['node','-e',"""
        const {catalogo}=require('./cidade-componentes-dados');
        require('./cidade-silhuetas');require('./cidade-bosques');require('./cidade-canteiros-editaveis');
        require('./cidade-ruas-editaveis');
        const blocos=[['bosque-editavel',BosquesEditaveis.pecas],['canteiro-editavel',CanteirosEditaveis.pecas],['rua-editavel',RuasEditaveis.pecas]];
        require('./cidade-detalhes-editaveis');
        const estruturas=new Map(DetalhesEditaveis.estruturas.map(p=>[p.id,p]));
        const grupos=new Set(blocos.flatMap(([,lista])=>lista.map(p=>p.grupo)));
        const pecas=catalogo.concat(NaturezaCidade.extras).filter(p=>!grupos.has(p.id)).map(p=>{
          if(estruturas.has(p.id))return [estruturas.get(p.id),'detalhe-editavel',1];
          const f=NaturezaCidade.tipos.includes(p.tipo)?'natureza':['predio','porta'].includes(p.tipo)?'fachadas':'pecas';
          return [p,f,f==='pecas'?1:2];
        });
        for(const [f,lista] of blocos)for(const p of lista)pecas.push([p,f,1]);
        for(const p of DetalhesEditaveis.pecas)pecas.push([p,'detalhe-editavel',1]);
        process.stdout.write(JSON.stringify(pecas));
    """],cwd=ROOT))
    atlas={};mascaras=[];indices={};ids={}
    for p,f,escala in catalogo:
        pagina,x,y=p['atlas'];nome=f'{f}-{pagina}.webp'
        if nome not in atlas:atlas[nome]=Image.open(ROOT/'arte/cidade'/nome).convert('RGBA').getchannel('A')
        w,h=p['w'],p['h']
        recorte=atlas[nome].crop((x*escala,y*escala,(x+w)*escala,(y+h)*escala))
        visivel=np.asarray(recorte.resize((w,h),Image.Resampling.BOX))>=128
        bits=np.packbits(visivel,bitorder='little').tobytes()
        if bits not in indices:
            indices[bits]=len(mascaras)
            mascaras.append(base64.b64encode(bits).decode('ascii'))
        ids[p['id']]=indices[bits]
    assert len(ids)==len(catalogo)
    (ROOT/'cidade-alpha.js').write_text('/* Gerado por selecao.py */\nglobalThis.AlfaCidade='+
        json.dumps(dict(ids=ids,mascaras=mascaras),separators=(',',':'))+';\n',encoding='utf8')


if __name__=='__main__':gerar()
