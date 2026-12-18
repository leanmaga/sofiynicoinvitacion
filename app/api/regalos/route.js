import {regalos} from '../../regalos.mjs';
import {almacen} from './almacen.mjs';

const ids = regalos.map(r=>r.id);
function respuesta(data, status=200) {
  return Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
}

export async function GET() {
  try {
    const ocupados = new Set(await almacen().listar());
    return respuesta({reservados:ids.filter(id=>ocupados.has(id))});
  } catch { return respuesta({},503); }
}

export async function POST(request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json') return respuesta({},403);
  const data = await request.json().catch(()=>null);
  if (!ids.includes(data?.id)) return respuesta({},400);
  try {
    const ok = await almacen().reservar(data.id);
    return respuesta({id:data.id},ok ? 201 : 409);
  } catch { return respuesta({},503); }
}
