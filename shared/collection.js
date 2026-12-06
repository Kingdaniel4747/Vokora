export function descendantFolders(collection, id) {
  const result = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const folder of collection.folders) if (result.has(folder.parent) && !result.has(folder.id)) { result.add(folder.id); changed = true; }
  }
  return result;
}

export function folderPath(collection, id) {
  const names = [], seen = new Set();
  while (id) {
    const folder = collection.folders.find(item => item.id === id);
    if (!folder || seen.has(id)) break;
    seen.add(id); names.unshift(folder.name); id = folder.parent;
  }
  return names.join(' / ');
}

export function moveItems(collection, selected, target) {
  const ids = new Set(selected);
  const all = [...collection.folders, ...collection.decks];
  if (!ids.size || [...ids].some(id => !all.some(item => item.id === id))) throw new Error('Die Auswahl ist nicht mehr vorhanden.');
  if (target !== null && !collection.folders.some(folder => folder.id === target)) throw new Error('Der Zielordner ist nicht mehr vorhanden.');
  for (const folder of collection.folders) if (ids.has(folder.id) && descendantFolders(collection, folder.id).has(target)) throw new Error('Ein Ordner kann nicht in sich selbst oder einen Unterordner verschoben werden.');
  const moved = new Set(all.filter(item => {
    if (!ids.has(item.id)) return false;
    let parent = item.parent;
    while (parent) {
      if (ids.has(parent)) return false;
      parent = collection.folders.find(folder => folder.id === parent)?.parent;
    }
    return true;
  }).map(item => item.id));
  const changed = item => moved.has(item.id) ? { ...item, parent: target } : item;
  const folders = collection.folders.map(changed), decks = collection.decks.map(changed);
  const names = new Set();
  for (const item of [...folders, ...decks]) {
    const key = JSON.stringify([item.parent, item.name]);
    if (names.has(key)) throw new Error(`Im Zielordner gibt es bereits „${item.name}“.`);
    names.add(key);
  }
  return { ...collection, folders, decks };
}

export function reorderItem(collection, id, offset) {
  const key = collection.folders.some(item => item.id === id) ? 'folders' : 'decks';
  const list = [...collection[key]], index = list.findIndex(item => item.id === id);
  if (index < 0) return collection;
  const siblings = list.map((item, i) => item.parent === list[index].parent ? i : -1).filter(i => i >= 0);
  const next = siblings[siblings.indexOf(index) + offset];
  if (next === undefined) return collection;
  [list[index], list[next]] = [list[next], list[index]];
  return { ...collection, [key]: list };
}
