export const contactos = [
  {nombre:'Sofi', telefono:'+54 9 11 6437-0302'},
];

export function avisosPara({tipo,detalle,nombre}) {
  if(tipo!=='asistencia'||detalle!=='Voy a estar') return [];
  return contactos.map(({nombre:destino,telefono})=>{
    const numero=telefono.replace(/\D/g,'');
    const texto='¡Hola, '+destino+'! Soy '+nombre.trim()+'. Confirmo que voy a estar en su casamiento. ¡Nos vemos en la fiesta!';
    return {destino,numero,url:'https://wa.me/'+numero+'?text='+encodeURIComponent(texto)};
  });
}
