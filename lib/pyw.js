import {loadPyodide} from './pyodide/pyodide.mjs';
let py=null,buf=[];
self.onmessage=async e=>{const m=e.data;try{if(!py){self.postMessage({st:'Wczytuję Pythona (za pierwszym razem kilka sekund)…'});py=await loadPyodide({indexURL:new URL('./pyodide/',import.meta.url).href,stdout:t=>buf.push(t),stderr:t=>buf.push('⚠ '+t)});}
  buf=[];py.globals.set('__inp',m.input||'');py.runPython("import sys,io\nsys.stdin=io.StringIO(__inp)");
  let r=await py.runPythonAsync(m.code);if(r&&r.toJs)r=r.toJs();self.postMessage({ok:true,out:buf,ret:r==null?null:String(r)})}catch(err){self.postMessage({ok:false,out:buf,err:String(err&&err.message||err)})}};
