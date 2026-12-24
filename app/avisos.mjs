export function whatsappPara({tipo,detalle,nombre}) {
  if(tipo!=='asistencia' || detalle!=='Voy a estar') return null;
  const url=new URL('https://wa.me/5491164370302');
  url.searchParams.set('text','¡Hola, Sofi! Soy '+nombre.trim()+'. Confirmo que voy a estar en su casamiento. ¡Nos vemos en la fiesta!');
  return url.href;
}
