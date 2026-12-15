'use strict';
const {execFile}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const G=require('../grimorio');
const todo=['solo',...G.kits.keys()];
assert.equal(todo.length,31);
async function run(){
 while(todo.length){
  const key=todo.shift();
  try{
   const {stdout}=await require('node:util').promisify(execFile)(process.execPath,[path.join(__dirname,'grimorio-jornada.cjs'),'8',key,...process.argv.slice(2)],{timeout:240000});
   const row=JSON.parse(stdout);
   assert.equal(row.key,key);
   console.log(JSON.stringify(row));
  }catch(e){console.error(key,e.message);process.exitCode=1;}
 }
}
Promise.all(Array.from({length:6},run));
