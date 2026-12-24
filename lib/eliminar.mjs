export async function ocultarRespuesta(conectar,tipo,id){
  if(!['asistencia','musica'].includes(tipo) || typeof id!=='string' ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) return false;
  const db=await conectar();
  const resultado=await db.collection('respuestas').updateOne(
    {_id:id,tipo,eliminadaEn:{$exists:false}},
    {$currentDate:{eliminadaEn:true}}
  );
  return resultado.modifiedCount===1;
}
