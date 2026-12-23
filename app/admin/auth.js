import {createHmac,timingSafeEqual,scryptSync} from 'node:crypto';
import {cookies} from 'next/headers';
import {base} from '../../lib/datos.mjs';

const variable=()=>process.env.ADMIN_CONFIG?.trim().split('.');
const firma=fecha=>createHmac('sha256',variable()[0]).update(fecha).digest('hex');
function igual(a,b){
  const x=Buffer.from(a),y=Buffer.from(b);
  return x.length===y.length && timingSafeEqual(x,y);
}
export function clave(valor){
  const [sal,hash]=variable()||[];
  return !!(sal && hash && typeof valor==='string' && valor.length<256 && igual(scryptSync(valor,sal,32).toString('hex'),hash));
}
export function sesion(){
  const exp=String(Date.now()+3600000);
  return exp+'.'+firma(exp);
}
export async function autorizado(){
  const valor=(await cookies()).get('boda_admin')?.value;
  if(!valor || !variable()?.[0])return false;
  const [exp,mac]=valor.split('.');
  return Number(exp)>Date.now() && !!mac && igual(mac,firma(exp));
}
const limites=new Map();
export async function permitido(req){
  if(!variable()?.[0])return false;
  const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'local';
  const bloque=Math.floor(Date.now()/600000);
  const _id=firma(ip+':'+bloque);
  if(process.env.MONGODB_URI){
    const doc=await (await base()).collection('intentos').findOneAndUpdate({_id},
      {$inc:{n:1},$setOnInsert:{vence:new Date((bloque+1)*600000)}},{upsert:true,returnDocument:'after'});
    return doc.n<=8;
  }
  for(const [key,limite] of limites) if(limite.bloque!==bloque)limites.delete(key);
  const n=(limites.get(_id)?.n||0)+1;
  limites.set(_id,{n,bloque});
  return n<=8;
}
