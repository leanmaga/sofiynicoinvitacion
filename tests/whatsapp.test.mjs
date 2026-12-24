import {test} from 'node:test';
import assert from 'node:assert/strict';
import {whatsappPara} from '../app/avisos.mjs';
const datos={tipo:'asistencia',nombre:' María & José ',detalle:'Voy a estar'};
test('Solo a Sofi con el nombre completo y sin emoji',()=>{
 const url=new URL(whatsappPara(datos));
 assert.equal(url.origin+url.pathname,'https://wa.me/5491164370302');
 assert.equal(url.searchParams.get('text'),'¡Hola, Sofi! Soy María & José. Confirmo que voy a estar en su casamiento. ¡Nos vemos en la fiesta!');
});
test('No abre WhatsApp para ausencias ni música',()=>{
 assert.equal(whatsappPara({...datos,detalle:'No puedo ir'}),null);
 assert.equal(whatsappPara({...datos,tipo:'musica'}),null);
});
