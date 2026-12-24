import {test} from 'node:test';
import assert from 'node:assert/strict';
import {avisosPara} from '../app/avisos.mjs';
import {notificar} from '../app/api/respuestas/whatsapp.mjs';

const datos={tipo:'asistencia',nombre:'María & José',detalle:'Voy a estar'};
const config={WA_TOKEN:'mock',WA_PHONE_ID:'123',WA_TEMPLATE:'boda',WA_LANGUAGE:'es_AR',WA_VERSION:'v22.0'};
test('Solo una asistencia positiva prepara dos chats con nombre',async()=>{
 const chats=avisosPara(datos);
 assert.deepEqual(chats.map(a=>new URL(a.url).pathname),['/5491164370302','/5491154020082']);
 for(const a of chats)assert.ok(new URL(a.url).searchParams.get('text').includes(datos.nombre));
 assert.deepEqual(await notificar(datos,{}),[]);
 for(const d of [{...datos,tipo:'musica'},{...datos,detalle:'No puedo ir'}]){
   let llamadas=0;
   assert.deepEqual(avisosPara(d),[]);
   await notificar(d,config,()=>{llamadas++});
   assert.equal(llamadas,0);
 }
});
test('Si un envío falla, se distingue el destino que sí aceptó Meta',async()=>{
 const llamadas=[];
 const resultado=await notificar(datos,config,async(url,options)=>{
   const body=JSON.parse(options.body);
   llamadas.push(body.to);
   if(body.to.endsWith('0082'))throw Error();
   return Response.json({messages:[{id:'ok'}]});
 });
 assert.deepEqual(llamadas,['5491164370302','5491154020082']);
 assert.deepEqual(resultado,['Sofi']);
});
