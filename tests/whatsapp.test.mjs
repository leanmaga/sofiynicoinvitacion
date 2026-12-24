import {test} from 'node:test';
import assert from 'node:assert/strict';
import {whatsappPara} from '../app/avisos.mjs';
const datos={tipo:'asistencia',nombre:' María & José ',detalle:'Voy a estar'};
test('Solo a Sofi con el nombre completo y sin emoji',()=>{
 const url=new URL(whatsappPara(datos));
 assert.equal(url.origin+url.pathname,'https://wa.me/5491164370302');
 assert.equal(url.searchParams.get('text'),'¡Hola, Sofi! Soy María & José. Confirmo que voy a estar en su casamiento. ¡Nos vemos en la fiesta!');
});
test('Personaliza el aviso de ausencia para Sofi',()=>{
 const url=new URL(whatsappPara({...datos,nombre:' Lucía Pérez ',detalle:'No puedo ir'}));
 assert.equal(url.origin+url.pathname,'https://wa.me/5491164370302');
 assert.equal(url.searchParams.get('text'),'¡Hola, Sofi! Soy Lucía Pérez. Gracias por la invitación. Esta vez no voy a poder acompañarlos. ¡Les deseo una fiesta hermosa y mucha felicidad a los dos!');
});
test('No abre WhatsApp para respuestas inválidas ni música',()=>{
 assert.equal(whatsappPara({...datos,detalle:'Tal vez'}),null);
 assert.equal(whatsappPara({...datos,tipo:'musica'}),null);
});
