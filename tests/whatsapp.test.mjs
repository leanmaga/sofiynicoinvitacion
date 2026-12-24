import {test} from 'node:test';
import assert from 'node:assert/strict';
import {avisosPara} from '../app/avisos.mjs';
import {notificar} from '../app/api/respuestas/whatsapp.mjs';

const datos={tipo:'asistencia',nombre:'María & José',detalle:'Voy a estar'};
const config={WA_TOKEN:'mock',WA_PHONE_ID:'123',WA_TEMPLATE:'boda',WA_LANGUAGE:'es_AR',WA_VERSION:'v22.0'};
test('Solo una asistencia positiva prepara el chat de Sofi con el nombre y sin emoji final',async()=>{
 const chats=avisosPara(datos);
 assert.deepEqual(chats.map(a=>new URL(a.url).pathname),['/5491164370302']);
 assert.equal(new URL(chats[0].url).searchParams.get('text'),'¡Hola, Sofi! Soy María & José. Confirmo que voy a estar en su casamiento. ¡Nos vemos en la fiesta!');
 assert.deepEqual(await notificar(datos,{}),[]);
 for(const d of [{...datos,tipo:'musica'},{...datos,detalle:'No puedo ir'}]){
   let llamadas=0;
   assert.deepEqual(avisosPara(d),[]);
   await notificar(d,config,()=>{llamadas++});
   assert.equal(llamadas,0);
 }
});
test('La API solo notifica a Sofi',async()=>{
 const llamadas=[];
 const resultado=await notificar(datos,config,async(url,options)=>{
   const body=JSON.parse(options.body);
   llamadas.push(body.to);

   return Response.json({messages:[{id:'ok'}]});
 });
 assert.deepEqual(llamadas,['5491164370302']);
 assert.deepEqual(resultado,['Sofi']);
});
