const key='trait-atlas:profiles:v1'
let memory=[]
export let profileStorageOK=true
export function profiles(){
 if(!profileStorageOK)return memory
 try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:memory}catch{profileStorageOK=false;return memory}
}
export function saveProfileSnapshot(name,bigFive,journey=null,interests=null){
 const profile={
  id:crypto.randomUUID(),name,createdAt:new Date().toISOString(),
  bigFive:{id:bigFive.id,name:bigFive.name,createdAt:bigFive.createdAt,answers:[...bigFive.answers]},
  ...(journey?{journey:{...journey,answers:[...journey.answers]}}:{}),
  ...(interests?{interests:{...interests,scores:{...interests.scores}}}:{})
 }
 updateProfile(profile)
 return profile
}
export function updateProfile(profile){
 memory=[profile,...profiles().filter(p=>p.id!==profile.id)]
 try{localStorage.setItem(key,JSON.stringify(memory))}catch{profileStorageOK=false}
}
export function clearProfiles(){
 memory=[]
 try{localStorage.removeItem(key)}catch{profileStorageOK=false}
}
