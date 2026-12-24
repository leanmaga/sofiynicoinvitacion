import {MongoClient} from 'mongodb';
import {list,get} from '@vercel/blob';
import {readdir,readFile} from 'node:fs/promises';
import path from 'node:path';

let cliente;
export async function base(){
  if (!cliente) cliente = new MongoClient(process.env.MONGODB_URI,{maxPoolSize:6,serverSelectionTimeoutMS:8000});
  await cliente.connect();
  return cliente.db('sofi_nico');
}

export async function archivos(prefix){
  let cursor;
  const items=[];
  do {
    const pagina=await list({prefix,cursor});
    items.push(...pagina.blobs);
    cursor=pagina.cursor;
  } while(cursor);
  return items;
}

export async function anteriores(){
  if(process.env.BLOB_READ_WRITE_TOKEN){
    const items=(await archivos('respuestas/')).filter(b=>b.pathname.endsWith('.json'));
    const rows=[];
    for(let i=0;i<items.length;i+=8){
      rows.push(...await Promise.all(items.slice(i,i+8).map(async b=>{
        const result=await get(b.pathname,{access:'private'});
        if(!result?.stream) throw Error('Respuesta inaccesible');
        const data=await new Response(result.stream).json();
        return {...data,_id:b.pathname.slice('respuestas/'.length,-5)};
      })));
    }
    return rows;
  }
  if(process.env.VERCEL) throw Error('Almacenamiento no configurado');
  const dir=process.env.RESPUESTAS_DIR||path.join(process.cwd(),'respuestas');
  const files=await readdir(dir).catch(e=>{if(e.code==='ENOENT')return [];throw e});
  return Promise.all(files.filter(f=>f.endsWith('.json')).map(async f=>JSON.parse(await readFile(path.join(dir,f),'utf8'))));
}

export async function respuestas(){
  if(!process.env.MONGODB_URI) return anteriores();
  return (await base()).collection('respuestas').find({eliminadaEn:{$exists:false}}).toArray();
}
