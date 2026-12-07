const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Three-way merge: independent entity/field edits commute, competing edits stay explicit.
export function mergeCollections(base, local, remote, choice = 'local') {
  const conflicts = [];
  function merge(before, ours, theirs, path) {
    if (same(ours, theirs)) return structuredClone(ours);
    if (same(before, ours)) return structuredClone(theirs);
    if (same(before, theirs)) return structuredClone(ours);
    if (Array.isArray(before) && Array.isArray(ours) && Array.isArray(theirs)) {
      const byId = list => new Map(list.map(item => [item.id, item]));
      const b = byId(before), l = byId(ours), r = byId(theirs);
      const items = new Map();
      for (const id of new Set([...b.keys(), ...l.keys(), ...r.keys()])) {
        const value = merge(b.get(id), l.get(id), r.get(id), `${path}/${id}`);
        if (value !== undefined) items.set(id, value);
      }
      const common = before.filter(item => l.has(item.id) && r.has(item.id)).map(item => item.id);
      const localOrder = ours.filter(item => common.includes(item.id)).map(item => item.id);
      const remoteOrder = theirs.filter(item => common.includes(item.id)).map(item => item.id);
      let order = ours;
      if (same(localOrder, common)) order = theirs;
      else if (!same(remoteOrder, common) && !same(localOrder, remoteOrder)) { conflicts.push(`${path}/Reihenfolge`); order = choice === 'remote' ? theirs : ours; }
      // Include additions from both devices, keeping each device's relative insertion order.
      const ids = order.map(item => item.id).filter(id => items.has(id));
      for (const list of [ours, theirs]) for (let i = 0; i < list.length; i++) {
        const id = list[i].id;
        if (!items.has(id) || ids.includes(id)) continue;
        const following = list.slice(i + 1).find(item => ids.includes(item.id));
        ids.splice(following ? ids.indexOf(following.id) : ids.length, 0, id);
      }
      return ids.map(id => items.get(id));
    }
    if (before && ours && theirs && [before, ours, theirs].every(v => typeof v === 'object' && !Array.isArray(v))) {
      const result = {};
      for (const key of new Set([...Object.keys(before), ...Object.keys(ours), ...Object.keys(theirs)])) {
        if (key === 'revision') continue;
        const value = merge(before[key], ours[key], theirs[key], `${path}/${key}`);
        if (value !== undefined) result[key] = value;
      }
      return result;
    }
    conflicts.push(path);
    return structuredClone(choice === 'remote' ? theirs : ours);
  }
  const value = merge({ folders: base.folders, decks: base.decks }, { folders: local.folders, decks: local.decks }, { folders: remote.folders, decks: remote.decks }, 'Sammlung');
  return { value: { ...value, revision: remote.revision }, conflicts };
}
