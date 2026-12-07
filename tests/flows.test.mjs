import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../server/app.mjs';
import {DEFAULT_SETTINGS} from '../shared/learning.js';
import {nextRun,schedule} from '../server/schedule.mjs';
test('calendar schedules handle DST, month ends and missed periods',()=>{
 const p={frequency:'monthly',time:'10:00',day:31,timeZone:'Europe/Berlin'};
 assert.equal(new Date(nextRun(p,Date.parse('2026-01-31T10:00Z'))).toISOString(),'2026-02-28T09:00:00.000Z');
 assert.equal(new Date(nextRun({...p,frequency:'daily',time:'02:30'},Date.parse('2026-03-28T03:00Z'))).toISOString(),'2026-03-30T00:30:00.000Z');
 assert.equal(new Date(nextRun({...p,frequency:'daily',time:'02:30'},Date.parse('2026-10-25T00:45Z'))).toISOString(),'2026-10-26T01:30:00.000Z');
 assert.throws(()=>schedule({...p,timeZone:'unknown'}));
});
test('flows deduplicate sources, preserve copies, isolate accounts and renew atomically across restart',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'vokora-flows-')); let now=Date.parse('2026-12-07T10:00Z'); let app=createApp({dataDir:directory,clock:()=>now});let base;
 async function listen(){await new Promise(r=>app.server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+app.server.address().port;}
 async function req(path,method='GET',body,cookie){const r=await fetch(base+'/api'+path,{method,headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],value:await r.json()};}
 try{
 await listen();const {cookie}=await req('/setup','POST',{username:'flow-admin',password:'isolated-test-password'});
 const value={revision:0,folders:[{id:'f',name:'F',parent:null},{id:'sub',name:'Sub',parent:'f'}],decks:[{id:'d',name:'D',parent:'sub',settings:DEFAULT_SETTINGS,cards:Array.from({length:8},(_,i)=>({id:'c'+i,front:'q'+i,back:'a'+i}))}]};
 let saved=(await req('/collection','PUT',value,cookie)).value;
 const config={name:'Mix',count:4,sources:[{kind:'folder',id:'f'},{kind:'deck',id:'d'},{kind:'card',id:'d:c0'}],settings:DEFAULT_SETTINGS,schedule:{frequency:'daily',time:'12:00',day:1,timeZone:'Europe/Berlin'}};
 let flow=(await req('/flows','POST',config,cookie)).value;assert.equal(flow.cards.length,4);assert.equal(new Set(flow.cards.map(c=>c.id)).size,4);
 const other=(await req('/flows','POST',{...config,name:'Other'},cookie)).value;
 const first=(await req('/sessions','POST',{flowId:flow.id,mode:'cards'},cookie)).value;
 const second=(await req('/sessions','POST',{flowId:other.id,mode:'cards'},cookie)).value;
 assert.equal((await req('/sessions','POST',{flowId:flow.id,mode:'choice'},cookie)).status,201);
 await req('/users','POST',{username:'learner',password:'isolated-test-password'},cookie);const learner=await req('/login','POST',{username:'learner',password:'isolated-test-password'});
 assert.deepEqual((await req('/flows','GET',undefined,learner.cookie)).value,[]);
 assert.equal((await req('/flows/'+flow.id+'/renew','POST',{revision:flow.revision},learner.cookie)).status,404);
 flow=(await req('/flows/'+flow.id+'/renew','POST',{revision:flow.revision},cookie)).value;
 assert.ok(flow.cards.every(c=>!first.state.cards.some(old=>old.id===c.id)));
 assert.equal((await req('/sessions/'+first.id,'GET',undefined,cookie)).status,404);
 assert.equal((await req('/sessions/'+second.id,'GET',undefined,cookie)).status,200);
 const frozen=structuredClone(flow.cards);
 saved=(await req('/collection','PUT',{...saved,decks:[]},cookie)).value;
 assert.deepEqual((await req('/flows','GET',undefined,cookie)).value.find(f=>f.id===flow.id).cards,frozen);
 assert.equal((await req('/sessions','POST',{flowId:flow.id,mode:'write'},cookie)).status,201);
 await app.close();now+=4*86400000;app=createApp({dataDir:directory,clock:()=>now});await listen();
 const renewed=(await req('/flows','GET',undefined,cookie)).value.find(f=>f.id===flow.id);assert.equal(renewed.cards.length,0);assert.match(renewed.error,/Nicht genügend/);assert.notEqual(renewed.version,flow.version);assert.ok(renewed.nextRun>now);
 assert.equal((await req('/sessions','GET',undefined,cookie)).value.length,0);
 assert.equal((await req('/flows/'+flow.id+'/renew','POST',{revision:flow.revision},cookie)).status,409);
 }finally{await app.close();await rm(directory,{recursive:true,force:true});}
});
