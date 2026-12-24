import {respuestas} from '../../lib/datos.mjs';
import {almacen} from '../api/regalos/almacen.mjs';
import {regalos} from '../regalos.mjs';
const fecha=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',dateStyle:'short',timeStyle:'short'});
export async function informe(){
  const [filas,ids]=await Promise.all([respuestas(),almacen().listar()]);
  filas.sort((a,b)=>new Date(b.fecha)-new Date(a.fecha));
  function datos(tipo){
    const entradas=filas.filter(r=>r.tipo===tipo);
    return {tipo,ids:entradas.map(r=>r._id),filas:entradas.map(r=>[r.nombre,r.detalle,fecha.format(new Date(r.fecha))])};
  }
  return [
    {titulo:'Asistencia',columnas:['Nombre','Respuesta','Fecha y hora'],...datos('asistencia')},
    {titulo:'Regalos',columnas:['Regalo','Estado'],filas:regalos.map(r=>[r.nombre,ids.includes(r.id)?'Reservado':'Disponible'])},
    {titulo:'Canciones',columnas:['Nombre','Canción y artista','Fecha y hora'],...datos('musica')}
  ];
}
