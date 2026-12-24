export function whatsappPara({tipo,detalle,nombre}) {
  if(tipo!=='asistencia' || !['Voy a estar','No puedo ir'].includes(detalle)) return null;
  const url=new URL('https://wa.me/5491164370302');
  const mensaje=detalle==='No puedo ir'
    ? 'Gracias por la invitación. Esta vez no voy a poder acompañarlos. ¡Les deseo una fiesta hermosa y mucha felicidad a los dos!'
    : 'Confirmo que voy a estar en su casamiento. ¡Nos vemos en la fiesta!';
  url.searchParams.set('text',`¡Hola, Sofi! Soy ${nombre.trim()}. ${mensaje}`);
  return url.href;
}
