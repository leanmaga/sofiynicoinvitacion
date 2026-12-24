import {notificar} from './whatsapp.mjs';
import {base} from '../../../lib/datos.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';
export async function POST(request) {
 let data;
 try { data = await request.json() } catch { return Response.json({}, {status:400}) }
 const {tipo,nombre,detalle} = data || {};
 if (!['asistencia','musica'].includes(tipo) || [nombre,detalle].some(v=>typeof v !== 'string' || !v.trim() || v.length>200) || (tipo==='asistencia' && !['Voy a estar','No puedo ir'].includes(detalle))) return Response.json({}, {status:400});
 const archivo = randomUUID() + '.json';
 const respuesta = JSON.stringify({tipo,nombre:nombre.trim(),detalle:detalle.trim(),fecha:new Date().toISOString()});
 if(process.env.MONGODB_URI){
   try {
     await (await base()).collection('respuestas').insertOne({_id:archivo.slice(0,-5),...JSON.parse(respuesta)});
   } catch {return Response.json({},{status:503})}
 } else if (process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN) {
   await put('respuestas/' + archivo, respuesta, {access:'private', contentType:'application/json'});
 } else {
   const dir=process.env.RESPUESTAS_DIR || path.join(process.cwd(),'respuestas');
   await mkdir(dir,{recursive:true});
   await writeFile(path.join(dir,archivo),respuesta,{flag:'wx'});
 }
 const aceptados=await notificar({tipo,nombre,detalle}).catch(()=>[]);
 return Response.json({ok:true,aceptados});
}
