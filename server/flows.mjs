import {randomUUID, randomInt} from 'node:crypto';
import {fail,text,settings} from './validation.mjs';
import {schedule,nextRun} from './schedule.mjs';
import {candidates} from '../shared/flow-selection.js';
export function flowConfig(body) {
  if(!Number.isInteger(body.count)||body.count<1||body.count>5000) fail('Wähle 1 bis 5.000 Karten.');
  if(!Array.isArray(body.sources)||!body.sources.length||body.sources.length>10000) fail('Wähle Quellen.');
  const sources=body.sources.map(s=>{if(!s||!['folder','deck','card'].includes(s.kind)||typeof s.id!=='string'||s.id.length>200)fail('Ungültige Quelle.');return {kind:s.kind,id:s.id};});
  return {name:text(body.name,'Name'),count:body.count,sources,schedule:schedule(body.schedule),settings:settings(body.settings)};
}
export function createFlows(db,readCollection,clock=Date.now) {
  const view=row=>({id:row.id,revision:row.revision,nextRun:row.next_run,...JSON.parse(row.content)});
  function renew(row,config=JSON.parse(row.content)) {
    const pool=candidates(readCollection({id:row.user_id}),config.sources), history=config.history||[];
    const ranks=new Map(history.map((id,i)=>[id,i]));
    const shuffled=pool.map(c=>({c,r:randomInt(0x1000000)})).sort((a,b)=>(ranks.has(a.c.id)?ranks.get(a.c.id)+1:0)-(ranks.has(b.c.id)?ranks.get(b.c.id)+1:0)||a.r-b.r).map(x=>x.c);
    const cards=pool.length>=config.count?shuffled.slice(0,config.count):[];
    const poolIds=new Set(pool.map(c=>c.id)),chosenIds=new Set(cards.map(c=>c.id));
    const value={...config,cards,version:randomUUID(),history:[...history.filter(id=>poolIds.has(id)&&!chosenIds.has(id)),...cards.map(c=>c.id)].slice(-Math.min(pool.length,config.count*3)),error:cards.length?null:'Nicht genügend Karten in den Quellen.',updated:clock()};
    db.exec('BEGIN IMMEDIATE');
    try {
      for(const s of db.prepare('SELECT id,content FROM sessions WHERE user_id=?').all(row.user_id))if(JSON.parse(s.content).source.flowId===row.id)db.prepare('DELETE FROM sessions WHERE id=?').run(s.id);
      db.prepare('UPDATE flows SET content=?,revision=revision+1,next_run=? WHERE id=?').run(JSON.stringify(value),nextRun(value.schedule,clock()),row.id);
      db.exec('COMMIT');
    }catch(e){db.exec('ROLLBACK');throw e;}
    return view(db.prepare('SELECT * FROM flows WHERE id=?').get(row.id));
  }
  function tick(){for(const row of db.prepare('SELECT * FROM flows WHERE next_run IS NOT NULL AND next_run<=?').all(clock()))renew(row);}
  return {view,renew,tick};
}
