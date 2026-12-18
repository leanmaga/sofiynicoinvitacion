'use client';
import {useEffect, useRef, useState} from 'react';
import {regalos} from './regalos.mjs';
import './lista-regalos.css';

export default function ListaRegalos() {
  const dialogo = useRef(null);
  const [abierto, abrir] = useState(false);
  const [ocupados, actualizar] = useState(null);
  const [elegido, elegir] = useState(null);
  const [guardando, guardar] = useState(false);
  const [aviso, avisar] = useState('');
  const [error, fallar] = useState(false);
  const [intento, reintentar] = useState(0);

  useEffect(()=>{
    if (!abierto || guardando) return;
    let activo = true, leyendo = false;
    async function cargar() {
      if (leyendo || document.hidden) return;
      leyendo = true;
      try {
        const res = await fetch('/api/regalos',{cache:'no-store',signal:AbortSignal.timeout(12000)});
        if (!res.ok) throw Error();
        const {reservados} = await res.json();
        if (!activo) return;
        actualizar(reservados);
        fallar(false);
        if (reservados.includes(elegido)) {
          elegir(null);
          avisar('Alguien acaba de reservar ese regalo. Elegí otro de la lista.');
        }
      } catch { if (activo) fallar(true); }
      finally { leyendo = false; }
    }
    cargar();
    const timer = setInterval(cargar,15000);
    document.addEventListener('visibilitychange',cargar);
    return ()=>{
      activo=false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange',cargar);
    };
  },[abierto,guardando,intento,elegido]);

  async function reservar({id,nombre}) {
    guardar(true);
    avisar('');
    try {
      const res = await fetch('/api/regalos',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id}),signal:AbortSignal.timeout(15000)});
      if (![201,409].includes(res.status)) throw Error();
      actualizar(prev=>[...new Set([...prev,id])]);
      avisar(res.status===201 ? '¡Gracias! Reservaste «'+nombre+'». La compra queda a tu cargo.'
        : 'Ya reservaron «'+nombre+'». Podés elegir otro regalo.');
    } catch {
      avisar('No pudimos confirmar tu reserva. Revisá la lista antes de volver a intentar.');
      fallar(true);
    } finally { elegir(null); guardar(false); }
  }

  return <>
    <button className="action abrir-regalos" aria-haspopup="dialog" onClick={()=>{
      actualizar(null); elegir(null); avisar(''); fallar(false); abrir(true);
      dialogo.current.showModal();
      dialogo.current.scrollTop=0;
    }}>Ver lista de regalos</button>
    <dialog ref={dialogo} className="lista-regalos" aria-labelledby="titulo-regalos"
      onClose={()=>abrir(false)} onCancel={e=>{if(guardando)e.preventDefault()}}>
      <div className="cabecera-regalos">
        <div><h2 id="titulo-regalos">Lista de regalos</h2>
          <button disabled={guardando} onClick={()=>dialogo.current.close()}>Cerrar ×</button>
        </div>
        <div aria-live="polite">
          {error ? <>No pudimos actualizar la lista. <button onClick={()=>reintentar(n=>n+1)}>Reintentar</button></>
          : aviso || (ocupados===null ? 'Consultando disponibilidad…' :
            ocupados.length===regalos.length ? '¡Ya se reservaron todos los regalos!' :
            'Elegí un regalo y confirmá para que quede tachado para todos. La reserva no realiza la compra.')}
        </div>
      </div>
      {ocupados && <ul>{regalos.map(r=>{
        const tomado=ocupados.includes(r.id);
        return <li key={r.id}>
          <div>{tomado ? <s>{r.nombre}</s> : r.nombre}
            {r.url && <a href={r.url} target="_blank" rel="noreferrer">Ver producto ↗</a>}
          </div>
          {tomado ? <small>Reservado</small> : elegido===r.id ?
            <div className="confirmar-regalo">
              <button disabled={guardando} onClick={()=>elegir(null)}>Cancelar</button>
              <button disabled={guardando||error} onClick={()=>reservar(r)}>{guardando?'Guardando…':'Confirmar reserva'}</button>
            </div> :
            <button disabled={guardando||error} aria-label={'Elegir '+r.nombre} onClick={()=>{avisar('');elegir(r.id)}}>Elegir</button>}
        </li>;
      })}</ul>}
    </dialog>
  </>;
}
