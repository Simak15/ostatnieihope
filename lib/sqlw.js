importScripts('sql-wasm.js');let SQL=null;
self.onmessage=async e=>{try{if(!SQL)SQL=await initSqlJs({locateFile:f=>f});const db=new SQL.Database();const res=db.exec(e.data.code);db.close();self.postMessage({ok:true,tables:res,out:[]})}catch(err){self.postMessage({ok:false,out:[],err:String(err.message||err)})}};
