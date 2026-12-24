'use client';
import {useRef} from 'react';

export default function Eliminar({tipo,id,fila}){
  const modal=useRef(null);
  const titulo=tipo==='musica'?'¿Eliminar esta canción?':'¿Eliminar esta respuesta?';
  return <>
    <button type="button" className="quitar papelera" title="Eliminar" aria-label={'Eliminar '+fila[1]+' de '+fila[0]} onClick={()=>modal.current.showModal()}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>
      </svg>
    </button>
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
