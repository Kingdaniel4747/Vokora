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

export function moveItem(collection, id, target) {
  const all = [...collection.folders, ...collection.decks];
  const item = all.find(value => value.id === id);
  if (!item) throw new Error('Das Element ist nicht mehr vorhanden.');
  if (target !== null && !collection.folders.some(folder => folder.id === target)) throw new Error('Der Zielordner ist nicht mehr vorhanden.');
  if (collection.folders.some(folder => folder.id === id) && descendantFolders(collection, id).has(target)) throw new Error('Ein Ordner kann nicht in sich selbst oder einen Unterordner verschoben werden.');
  if (all.some(value => value.id !== id && value.parent === target && value.name === item.name)) throw new Error(`Im Zielordner gibt es bereits „${item.name}“.`);
  const moved = value => value.id === id ? { ...value, parent: target } : value;
  return { ...collection, folders: collection.folders.map(moved), decks: collection.decks.map(moved) };
}
