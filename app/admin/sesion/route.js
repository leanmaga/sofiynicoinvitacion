import {NextResponse} from 'next/server';
import {clave,permitido,sesion} from '../auth';
export async function POST(req){
  const origin=req.headers.get('origin');
  if(!origin || origin!==new URL(req.url).origin)return new Response(null,{status:403});
  const data=await req.formData();
  const salir=data.has('salir');
  const volver=(ruta)=>NextResponse.redirect(new URL(ruta,req.url),303);
  if(!salir){
    if(!await permitido(req))return volver('/admin?error=limite');
    if(!clave(data.get('clave')))return volver('/admin?error=clave');
  }
  const res=volver('/admin');
  res.cookies.set('boda_admin',salir?'':sesion(),{path:'/admin',httpOnly:true,sameSite:'strict',secure:!!process.env.VERCEL,maxAge:salir?0:3600});
  return res;
}
