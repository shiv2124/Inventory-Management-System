import assert from 'node:assert/strict';
function validateFirestoreValue(value,parentIsArray=false){
  if(Array.isArray(value)){assert.equal(parentIsArray,false,'Firestore does not support nested arrays');for(const child of value)validateFirestoreValue(child,true);}
  else if(value&&typeof value==='object')for(const child of Object.values(value))validateFirestoreValue(child,false);
}
export class FakeDB {
  records=new Map();pending=Promise.resolve();
  put(path,data){this.records.set(path,structuredClone(data));}
  read(path){return structuredClone(this.records.get(path));}
  doc(path){return {path,id:path.split('/').at(-1),get:async()=>this.snap(path),set:async(data,options)=>this.put(path,options?.merge?{...this.read(path),...data}:data)};}
  collection(path){return {path,query:true,get:async()=>this.querySnap(path)};}
  snap(path){const value=this.read(path);return {id:path.split('/').at(-1),ref:this.doc(path),exists:value!==undefined,data:()=>value};}
  querySnap(path){return {docs:[...this.records.keys()].filter(key=>key.startsWith(path+'/')&&key.split('/').length===path.split('/').length+1).map(key=>this.snap(key))};}
  async runTransaction(callback){
    const previous=this.pending;let release;this.pending=new Promise(resolve=>{release=resolve;});await previous;
    const writes=[];
    const get=async ref=>{assert.equal(writes.length,0,'All transaction reads must precede writes');return ref.query?this.querySnap(ref.path):this.snap(ref.path);};
    try{
      const result=await callback({get,getAll:async(...refs)=>Promise.all(refs.map(get)),
        create:(ref,data)=>{assert.ok(!this.records.has(ref.path));writes.push([ref.path,data]);},
        set:(ref,data,options)=>writes.push([ref.path,options?.merge?{...this.read(ref.path),...data}:data]),
        update:(ref,data)=>{assert.ok(this.records.has(ref.path));writes.push([ref.path,{...this.read(ref.path),...data}]);},
        delete:ref=>writes.push([ref.path,undefined]),
      });
      for(const[,value]of writes)validateFirestoreValue(value);
      for(const[path,value]of writes){if(value===undefined)this.records.delete(path);else this.put(path,value);}return result;
    }finally{release();}
  }
}
