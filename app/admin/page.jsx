import Eliminar from './Eliminar';
import {autorizado} from './auth';
import {informe} from './informe';
import './panel.css';

export const metadata={title:'Administración · Sofi y Nico',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';

export default async function Admin({searchParams}){
  const {error,vista,borrado}=await searchParams;
  if(!await autorizado())return <div className="gestion acceso">
    <form method="post" action="/admin/sesion">
      <small>20 · 02 · 2027</small>
      <h1>Sofi y Nico</h1>
      <label>Contraseña de administrador
        <input type="password" name="clave" autoComplete="current-password" required maxLength={256}/>
      </label>
      {error && <p role="alert">{error==='limite'?'Esperá diez minutos antes de volver a intentar.':'Contraseña incorrecta.'}</p>}
      <button>Ingresar</button>
    </form>
  </div>;
  const hojas=await informe().catch(()=>null);
  const indice=['asistencia','regalos','musica'].indexOf(vista);
  const actual=hojas?.[Math.max(0,indice)];
  const si=hojas?.[0].filas.filter(r=>r[1]==='Voy a estar').length;
  return <div className="gestion"><div className="contenedor">
    <div className="barra">
      <div><small>Administración · 20.02.2027</small><h1>Sofi y Nico</h1></div>
      {hojas && <a href="/admin/excel" download>Descargar XLS ↓</a>}
      <form method="post" action="/admin/sesion"><button name="salir" value="1">Salir</button></form>
    </div>
    {!hojas ? <p>No pudimos cargar los datos. <a href="/admin">Volver a intentar</a></p> : <>
      <div className="totales">
        {[[si,'Respuestas afirmativas'],[hojas[0].filas.length-si,'No asisten'],
          [hojas[1].filas.filter(r=>r[1]==='Reservado').length+' / '+hojas[1].filas.length,'Regalos reservados'],
          [hojas[2].filas.length,'Canciones para el DJ']].map(([n,t])=><div key={t}><strong>{n}</strong>{t}</div>)}
      </div>
      <nav aria-label="Listados">{hojas.map((h,i)=><a key={h.titulo} aria-current={h===actual?'page':undefined}
        href={'/admin?vista='+['asistencia','regalos','musica'][i]}>{h.titulo}</a>)}</nav>
      {borrado && <p role="status">{borrado==='ok'?'Se eliminó el envío.':borrado==='ausente'?'El registro ya no está disponible.':'No se pudo eliminar. Volvé a intentar.'}</p>}
      <div className="tabla"><table aria-label={actual.titulo}>
        <thead><tr>{actual.columnas.map(c=><th key={c}>{c}</th>)}{actual.tipo && <th>Acción</th>}</tr></thead>
        <tbody>{actual.filas.map((fila,i)=><tr key={actual.ids?.[i]??i}>{fila.map((v,j)=><td key={j}>{v}</td>)}{actual.ids?.[i] && <td><Eliminar tipo={actual.tipo} id={actual.ids[i]} fila={fila}/></td>}</tr>)}
        {!actual.filas.length && <tr><td colSpan={actual.columnas.length+Number(!!actual.tipo)}>Todavía no hay respuestas.</td></tr>}</tbody>
      </table></div>
      <p>Horarios de Argentina · Se muestra cada envío por separado.</p>
    </>}
  </div></div>
}
