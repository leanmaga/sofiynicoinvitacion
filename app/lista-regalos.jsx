'use client';
import {useEffect, useRef, useState} from 'react';
import {regalos} from './regalos.mjs';
import './lista-regalos.css';

export default function ListaRegalos() {
  const dialogo = useRef(null);
  const confirmacion = useRef(null);
  const [pendiente, elegir] = useState(null);
  const [abierto, abrir] = useState(false);
  const [ocupados, actualizar] = useState(null);
  const [guardando, guardar] = useState(null);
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
  },[abierto,guardando,intento]);

  useEffect(()=>{
    if (!pendiente) return;
    if (ocupados?.includes(pendiente.id) || error) {
      confirmacion.current.close();
      elegir(null);
      if (!error) avisar('Ya reservaron «'+pendiente.nombre+'». Podés elegir otro regalo.');
    } else if (!confirmacion.current.open) {
      confirmacion.current.showModal();
    }
  },[pendiente,ocupados,error]);

  async function reservar({id,nombre}) {
    guardar(id);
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
    } finally { guardar(null); }
  }

  return <>
    <button className="action abrir-regalos" aria-haspopup="dialog" onClick={()=>{
      actualizar(null); avisar(''); fallar(false); abrir(true);
      dialogo.current.showModal();
      dialogo.current.scrollTop=0;
    }}>Ver lista de regalos</button>
    <dialog ref={dialogo} className="lista-regalos" aria-labelledby="titulo-regalos"
      onClose={()=>abrir(false)} onCancel={e=>{if(guardando)e.preventDefault()}}>
      <div className="cabecera-regalos">
        <div><h2 id="titulo-regalos">Lista de regalos</h2>
          <button disabled={!!guardando} onClick={()=>dialogo.current.close()}>Cerrar ×</button>
        </div>
        <div aria-live="polite">
          {error ? <>No pudimos actualizar la lista. <button onClick={()=>reintentar(n=>n+1)}>Reintentar</button></>
          : guardando ? 'Reservando…' : aviso || (ocupados===null ? 'Consultando disponibilidad…' :
            ocupados.length===regalos.length ? '¡Ya se reservaron todos los regalos!' :
            'Elegí un regalo y confirmá tu reserva.')}
        </div>
      </div>
      {ocupados && <ul>{regalos.map(r=>{
        const tomado=ocupados.includes(r.id);
        return <li key={r.id}>
          <label>
            <input type="checkbox" checked={tomado} disabled={tomado || !!guardando || error}
              aria-haspopup="dialog" onChange={()=>elegir(r)} />
            <span>{r.nombre}</span>
          </label>
          {r.url && <a href={r.url} target="_blank" rel="noreferrer">Ver producto ↗</a>}
        </li>;
      })}</ul>}
    </dialog>
    <dialog className="confirmacion-regalo" ref={confirmacion} aria-labelledby="pregunta-regalo"
      aria-describedby="detalle-regalo" onClose={()=>elegir(null)}>
      <h2 id="pregunta-regalo">¿Estás seguro de que querés comprar «{pendiente?.nombre}» para Sofía y Nico?</h2>
      <p id="detalle-regalo">Al confirmar, el regalo quedará reservado para vos. La compra se hace por separado.</p>
      <div>
        <button type="button" autoFocus onClick={()=>confirmacion.current.close()}>No</button>
        <button type="button" disabled={!pendiente || !!guardando || error} onClick={()=>{
          confirmacion.current.close();
          reservar(pendiente);
        }}>Sí</button>
      </div>
    </dialog>
  </>;
}
