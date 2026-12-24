'use client';
import {useRef} from 'react';

export default function Eliminar({tipo,id,fila}){
  const modal=useRef(null);
  const titulo=tipo==='musica'?'¿Eliminar esta canción?':'¿Eliminar esta respuesta?';
  return <>
    <button className="quitar" aria-label={'Eliminar '+fila[1]+' de '+fila[0]} onClick={()=>modal.current.showModal()}>Eliminar</button>
    <dialog ref={modal} aria-label={titulo} className="aviso-borrar">
      <h2>{titulo}</h2>
      <p><b>{fila[0]}</b><br/>{fila[1]}<br/>{fila[2]}</p>
      <p>Este envío dejará de aparecer en el panel y en las próximas descargas de Excel.</p>
      <form method="post" action="/admin/eliminar">
        <input type="hidden" name="tipo" value={tipo}/>
        <input type="hidden" name="id" value={id}/>
        <button type="button" className="quitar" autoFocus onClick={()=>modal.current.close()}>Cancelar</button>
        <button type="submit">Sí, eliminar</button>
      </form>
    </dialog>
  </>;
}
