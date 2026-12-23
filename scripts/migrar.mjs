import {base,anteriores,archivos} from '../lib/datos.mjs';
if(!process.env.MONGODB_URI || !process.env.BLOB_READ_WRITE_TOKEN) throw Error('Faltan credenciales');
try {
  const db=await base();
  const rows=await anteriores();
  const gifts=await archivos('regalos-sofi-nico/');
  for(const {_id,...data} of rows)
    await db.collection('respuestas').updateOne({_id},{$setOnInsert:data},{upsert:true});
  for(const b of gifts)
    await db.collection('reservas').updateOne({_id:b.pathname.split('/')[1]},{$setOnInsert:{fecha:b.uploadedAt}},{upsert:true});
  await db.collection('intentos').createIndex({vence:1},{expireAfterSeconds:0});
  console.log('Respuestas y reservas importadas',rows.length,gifts.length);
  process.exit(0);
} catch { console.error('No se completó la migración'); process.exit(1); }
