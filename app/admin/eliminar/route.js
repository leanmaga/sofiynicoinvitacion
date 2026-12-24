import {NextResponse} from 'next/server';
import {autorizado} from '../auth';
import {ocultarRespuesta} from '../../../lib/eliminar.mjs';
import {base} from '../../../lib/datos.mjs';

export async function POST(req){
  if(req.headers.get('origin')!==new URL(req.url).origin || !await autorizado())
    return new Response(null,{status:403});
  const datos=await req.formData();
  const tipo=datos.get('tipo');
  const id=datos.get('id');
  let resultado='error';
  try {
    resultado=await ocultarRespuesta(base,tipo,id) ? 'ok' : 'ausente';
  } catch {}
  const vista=tipo==='musica'?'musica':'asistencia';
  return NextResponse.redirect(new URL('/admin?vista='+vista+'&borrado='+resultado,req.url),303);
}
