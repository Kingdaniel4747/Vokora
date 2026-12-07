export function candidates(value,sources) {
  const folders=new Set(sources.filter(s=>s.kind==='folder').map(s=>s.id));
  const decks=new Set(sources.filter(s=>s.kind==='deck').map(s=>s.id));
  const cards=new Set(sources.filter(s=>s.kind==='card').map(s=>s.id));
  let changed=true;
  while(changed){changed=false;for(const folder of value.folders)if(folders.has(folder.parent)&&!folders.has(folder.id)){folders.add(folder.id);changed=true;}}
  return value.decks.flatMap(deck=>deck.cards.filter(card=>folders.has(deck.parent)||decks.has(deck.id)||cards.has(deck.id+':'+card.id)).map(card=>({...card,id:deck.id+':'+card.id})));
}
