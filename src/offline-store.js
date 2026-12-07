const DB_NAME = 'vokora-offline';
const SCHEMA = 1;
const REVOKED='vokora-offline-revoked';
let database, volatileState;
let unavailable = false;
const storageFailure = () => Object.assign(new Error('Der lokale Speicher ist voll oder gesperrt. Bitte online speichern.'),{storage:true});
function open() {
  return database ||= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, SCHEMA);
    request.onupgradeneeded = () => request.result.createObjectStore('state');
    request.onerror = () => reject(new Error('Der lokale Speicher ist nicht verfügbar.'));
    request.onsuccess = () => { request.result.onversionchange = () => { request.result.close(); database = null; }; resolve(request.result); };
  });
}
export const offlineStore = {
  get unavailable(){return unavailable;},
  async clear() {
    volatileState={schema:SCHEMA};let marked=false;
    try{localStorage.setItem(REVOKED,'1');marked=true;}catch{/* A successful database deletion is sufficient. */}
    try{
      const db=await open();
      await new Promise((resolve,reject)=>{const tx=db.transaction('state','readwrite');tx.objectStore('state').delete('current');tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(storageFailure());});
    }catch{if(!marked)throw new Error('Lokale Kontodaten konnten nicht gesperrt werden. Bitte entferne die Browserdaten dieser Vokora-Instanz.');}
  },
  async read() {
    try{if(localStorage.getItem(REVOKED))return {schema:SCHEMA,pendingLogout:true};}catch{unavailable=true;return {schema:SCHEMA};}
    if(unavailable)return volatileState||{schema:SCHEMA};
    try{
      const db = await open();
      return await new Promise((resolve, reject) => { const tx = db.transaction('state', 'readonly'), r = tx.objectStore('state').get('current'); tx.oncomplete = () => resolve(r.result || { schema: SCHEMA }); tx.onerror = () => reject(tx.error); });
    }catch{unavailable=true;return volatileState||{schema:SCHEMA};}
  },
  async write(value) {
    volatileState=structuredClone(value);
    if(unavailable)throw storageFailure();
    try{
      const db = await open();
      await new Promise((resolve, reject) => { const tx = db.transaction('state', 'readwrite'); tx.objectStore('state').put(value, 'current'); tx.oncomplete = resolve; tx.onabort = tx.onerror = () => reject(storageFailure()); });
      try{localStorage.removeItem(REVOKED);}catch{/* Without access to the marker the next read fails closed. */}
    }catch{unavailable=true;throw storageFailure();}
  },
};
