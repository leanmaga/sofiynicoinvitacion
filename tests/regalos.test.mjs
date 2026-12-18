import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {regalos} from '../app/regalos.mjs';
import {local,almacen} from '../app/api/regalos/almacen.mjs';

test('Catálogo de 15 regalos sin identificadores repetidos',()=>{
  assert.equal(regalos.length,15);
  assert.equal(new Set(regalos.map(r=>r.id)).size,15);
});
test('Solo un invitado puede reservar el mismo regalo y se conserva al reabrir',async t=>{
  const dir=await mkdtemp(path.join(tmpdir(),'sofi-nico-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const resultados=await Promise.all(Array.from({length:20},()=>local(dir).reservar('mesa')));
  assert.equal(resultados.filter(Boolean).length,1);
  assert.deepEqual(await local(dir).listar(),['mesa']);
  assert.equal(await local(dir).reservar('essen'),true);
});
test('Supabase reconoce únicamente un conflicto de clave duplicada como reserva previa',async t=>{
  process.env.REGALOS_BACKEND='supabase';
  process.env.SUPABASE_URL='https://example.invalid';
  process.env.SUPABASE_SECRET_KEY='prueba';
  const respuestas=[new Response(null,{status:201}),Response.json({code:'23505'},{status:409}),Response.json([{regalo_id:'mesa'}]),new Response(null,{status:503})];
  t.mock.method(globalThis,'fetch',async()=>respuestas.shift());
  const db=almacen();
  assert.equal(await db.reservar('mesa'),true);
  assert.equal(await db.reservar('mesa'),false);
  assert.deepEqual(await db.listar(),['mesa']);
  await assert.rejects(db.reservar('mesa'));
});
