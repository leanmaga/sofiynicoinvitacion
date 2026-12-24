import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {ocultarRespuesta} from '../lib/eliminar.mjs';

test('Elimina un solo envío de una persona y conserva sus otros datos',async()=>{
  const registros=['asistencia','asistencia','musica'].map(tipo=>({_id:randomUUID(),nombre:'Ana',tipo}));
  const conectar=async()=>({collection:nombre=>{
    assert.equal(nombre,'respuestas');
    return {updateOne:async(filtro,cambio)=>{
      assert.deepEqual(filtro.eliminadaEn,{$exists:false});
      assert.deepEqual(cambio,{$currentDate:{eliminadaEn:true}});
      const fila=registros.find(r=>r._id===filtro._id && r.tipo===filtro.tipo && !r.eliminadaEn);
      if(fila)fila.eliminadaEn=new Date();
      return {modifiedCount:fila?1:0};
    }};
  }});
  const quitar=(tipo,i)=>ocultarRespuesta(conectar,tipo,registros[i]._id);
  assert.equal(await quitar('asistencia',2),false);
  assert.equal(await quitar('asistencia',0),true);
  assert.equal(await quitar('asistencia',0),false);
  assert.equal(await quitar('musica',2),true);
  assert.deepEqual(registros.filter(r=>!r.eliminadaEn),[registros[1]]);
});
test('Rechaza regalos y datos inválidos antes de consultar la base',async()=>{
  assert.equal(await ocultarRespuesta(null,'regalos',randomUUID()),false);
  assert.equal(await ocultarRespuesta(null,'musica',null),false);
});
