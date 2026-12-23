'use strict';
// Persistent identity. Never derive a character ID from a release tag, URL or date.
const PNLProfile=(()=>{
 const main='pnl.city.profile.v1', backup='pnl.city.character.backup',
 trial='pnl.city.preview.profile.v1', flag='pnl.city.preview.active';
 function active(){try{return sessionStorage.getItem(flag)==='1'}catch{return false}}
 function valid(p,test){
  return p && typeof p.characterId==='string' && p.characterId.startsWith('city-') &&
   p.characterId.startsWith('city-preview-')===test && typeof p.nickname==='string' &&
   Number.isInteger(p.artIndex) && p.artIndex>=0 && p.artIndex<6;
 }
 function get(key){try{return JSON.parse(PNLSync.storage.getItem(key))}catch{return null}}
 function put(key,p){try{
  const value=JSON.stringify(p);
  if(PNLSync.storage.getItem(key)!==value)PNLSync.storage.setItem(key,value);
  return PNLSync.storage.getItem(key)===value
 }catch{return false}}
 function save(p,test=active()){
  if(!valid(p,test))return false;
  if(test)return put(trial,p);
  if(!put(main,p))return false;
  put(backup,p);return true
 }
 function read(test=active(),makeId){
  const raw=get(test?trial:main),copy=test?null:get(backup);
  let p=valid(raw,test)?raw:valid(copy,false)?copy:null;
  if(!p&&!test&&makeId&&raw&&!raw.characterId&&Number.isInteger(raw.artIndex)&&raw.artIndex>=0&&raw.artIndex<6&&typeof raw.nickname==='string'){
   p={...raw,characterId:makeId()};
  }
  if(!p)return null;
  p={...p,roleId:'NVVP'};
  if(!test)save(p,false);
  return p
 }
 function enterCity(){
  const returning=new URLSearchParams(location.search).get('from')==='office';
  if(active()&&(!returning||globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.type==='reload'||!read(true)))try{sessionStorage.removeItem(flag)}catch{}
 }
 return {read,save,enterCity,active}
})();
