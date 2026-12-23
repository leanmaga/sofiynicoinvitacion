import {base} from '../../../lib/datos.mjs';
import {list, put} from '@vercel/blob';
import {mkdir, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

const prefix = 'regalos-sofi-nico/';
const options = {access:'private', addRandomSuffix:false, allowOverwrite:false};

export function almacen() {
  if(process.env.MONGODB_URI) return {
    async listar(){return (await base()).collection('reservas').distinct('_id')},
    async reservar(id){
      try {
        await (await base()).collection('reservas').insertOne({_id:id,fecha:new Date()});
        return true;
      } catch(e){if(e.code===11000)return false;throw e}
    }
  };
  if (process.env.REGALOS_BACKEND === 'supabase') {
    const url = new URL('/rest/v1/reservas_sofi_nico', process.env.SUPABASE_URL);
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!key || url.protocol !== 'https:') throw Error('Supabase sin configurar');
    async function consultar(id) {
      const res = await fetch(url, {
        method:id ? 'POST' : 'GET', cache:'no-store', redirect:'error',
        headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'},
        body:id ? JSON.stringify({regalo_id:id}) : undefined,
        signal:AbortSignal.timeout(8000)
      });
      if (id && res.status === 409 && (await res.json()).code === '23505') return false;
      if (!res.ok) throw Error('Supabase no disponible');
      return id ? true : (await res.json()).map(row=>row.regalo_id);
    }
    return {listar:()=>consultar(), reservar:consultar};
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    async function listar() {
      const {blobs} = await list({prefix});
      return blobs.map(b=>b.pathname.slice(prefix.length));
    }
    return {listar, async reservar(id) {
      try {
        await put(prefix+id, 'reservado', options);
        return true;
      } catch (error) {
        if ((await listar()).includes(id)) return false;
        throw error;
      }
    }};
  }
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') throw Error('Sin almacenamiento');
  return local(path.join(process.cwd(),'respuestas',prefix));
}

export function local(dir) {
  return {
    async listar() {
      await mkdir(dir,{recursive:true});
      return readdir(dir);
    },
    async reservar(id) {
      await mkdir(dir,{recursive:true});
      try {
        await writeFile(path.join(dir,id),'reservado',{flag:'wx'});
        return true;
      } catch (error) {
        if (error.code === 'EEXIST') return false;
        throw error;
      }
    }
  };
}
