import { fail } from './validation.mjs';
export function schedule(value) {
  if (value == null) return null;
  if (!['daily','weekly','monthly'].includes(value.frequency) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.time) || !Number.isInteger(value.day) || value.day < 1 || value.day > (value.frequency === 'weekly' ? 7 : 31)) fail('Ungültiger Zeitplan.');
  try { new Intl.DateTimeFormat('en', {timeZone:value.timeZone}).format(); } catch { fail('Ungültige Zeitzone.'); }
  if(typeof value.timeZone !== 'string') fail('Zeitzone fehlt.');
  return {frequency:value.frequency,time:value.time,day:value.day,timeZone:value.timeZone};
}
export function nextRun(plan, after = Date.now()) {
  if (!plan) return null;
  const fmt = new Intl.DateTimeFormat('en-CA', {timeZone:plan.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const parts = t => Object.fromEntries(fmt.formatToParts(t).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
  const start = parts(after), [hour,minute] = plan.time.split(':').map(Number);
  for(let n=0;n<370;n++) {
    const date=new Date(Date.UTC(start.year,start.month-1,start.day+n));
    const y=date.getUTCFullYear(),m=date.getUTCMonth()+1,d=date.getUTCDate();
    if(plan.frequency==='weekly' && (date.getUTCDay()||7)!==plan.day) continue;
    if(plan.frequency==='monthly' && d!==Math.min(plan.day,new Date(Date.UTC(y,m,0)).getUTCDate())) continue;
    const target=Date.UTC(y,m-1,d,hour,minute); let candidate=target;
    for(let i=0;i<3;i++){const p=parts(candidate);candidate+=target-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);}
    // Search both sides of DST transitions; missing local times are skipped, repeated times run once.
    let first=null;
    for(let delta=-180;delta<=180;delta++) {const t=candidate+delta*60000,p=parts(t);if(p.year===y&&p.month===m&&p.day===d&&p.hour===hour&&p.minute===minute){first=t;break;}}
    if(first!==null&&first>after) return first;
  }
  fail('Kein nächster Termin gefunden.');
}
