'use client';
import {useEffect,useRef,useState} from 'react';
import {boda} from './datos';
import ListaRegalos from './lista-regalos';
import {avisosPara} from './avisos.mjs';
import Vals from './vals';
import Alianza from './alianza';
import Bienvenida, {fotosHistoria} from './bienvenida';
import {animate, inView} from 'motion';
import './book-intro.css';
import './boda.css';


const titulos=['Nos casamos','Nuestra historia','Cuenta regresiva','Civil y fiesta','Cómo llegar','Regalos','Nuestra playlist','Cómo nos vestimos','La fiesta en tus fotos','¿Nos acompañás?'];

// Conservamos los enlaces compartidos aunque cambie el orden.
const anclas = {f: 6, d: 4, e: 5, fotos: 'fotos', asistencia: 9};

function Hashtag() {
  const etiqueta = '#SofiNicoBoda';
  const [estado, setEstado] = useState('Copiar hashtag');
  return <div className="hashtag-fiesta">
    <p>Si compartís fotos en Instagram, usá</p>
    <strong>{etiqueta}</strong>
    <button type="button" aria-live="polite" onClick={async () => {
      try {
        await navigator.clipboard.writeText(etiqueta);
        setEstado('¡Hashtag copiado!');
      } catch {
        setEstado('Seleccioná el hashtag para copiarlo');
      }
    }}>{estado}</button>
  </div>;
}

function Navegacion() {
  return <nav className="accesos-boda" aria-label="Accesos de la invitación">
    <a href="#seccion-3">Fechas</a>
    <a href="#seccion-6">Ubicación</a>
    <a href="#seccion-9">Confirmar asistencia</a>
  </nav>;
}
function Portada({cover,video,abriendo,abrir}){
 return <div className="book-perspective"><button type="button" ref={cover} className={'enchanted-book album '+(abriendo?'abriendo':'')} onClick={abrir} aria-label="Abrir el libro de Sofi y Nico">
   <span className="book-paper"/><span className="book-cover"><video ref={video} className="film-portada" preload="auto" muted loop playsInline poster="/fotos/galeria1.jpg" aria-hidden="true"/><span className="book-border">
   <span className="fecha-tapa">{boda.fechaCorta}</span><Alianza visible={!abriendo}/>
   <span className="firma">Sofi <span className="ampersand">&amp;</span> Nico</span><span className="leyenda">Nuestro casamiento</span>
   <span className="abrir">Abrir la invitación →</span></span></span></button></div>
}function HeroBoda({heading}) {
  return <div className="hero-invitacion">
    <p className="leyenda">Nos casamos</p>
    <h1 ref={heading} tabIndex={-1}>Sofi <span className="ampersand">&amp;</span> Nico</h1>
    <time dateTime={boda.fecha}>{boda.fechaLarga}</time>
    <p>Te elijo hoy y por el resto de mi vida.</p>
    <a href="#seccion-1">Nuestra historia ↓</a>
  </div>;
}
function Historia(){
 const dialogo=useRef(null);
 const [foto,setFoto]=useState(0);
 function avanzar(delta) {
   setFoto(actual => (actual + delta + fotosHistoria.length) % fotosHistoria.length);
 }
 return <><ol className="recuerdos">{fotosHistoria.map((archivo,i)=><li key={archivo}>
   <span className="marca-recuerdo">{String(i+1).padStart(2,'0')}</span>
   <button aria-label={`Ampliar recuerdo ${i+1}`} onClick={()=>{setFoto(i);dialogo.current.showModal()}}>
     <img loading="lazy" src={'/fotos/'+archivo} alt={`Recuerdo ${i+1} de Sofi y Nico`}/>
   </button></li>)}</ol>
   <dialog ref={dialogo} className="foto-ampliada" aria-label="Fotos de Sofi y Nico" onKeyDown={evento=>{
     if(evento.key==='ArrowLeft') avanzar(-1);
     if(evento.key==='ArrowRight') avanzar(1);
   }}>
   <div className="controles-fotos">
     <button aria-label="Foto anterior" onClick={()=>avanzar(-1)}>&larr;</button>
     <span aria-live="polite">{foto+1} / {fotosHistoria.length}</span>
     <button aria-label="Foto siguiente" onClick={()=>avanzar(1)}>&rarr;</button>
     <button onClick={()=>dialogo.current.close()}>Cerrar &times;</button>
   </div>
   <img alt={`Recuerdo ${foto+1} de Sofi y Nico`} src={'/fotos/'+fotosHistoria[foto]}/></dialog></>;
}
function Consejos() {
  const dialogo = useRef(null);
  return <>
    <button className="action" aria-haspopup="dialog" onClick={()=>dialogo.current.showModal()}>Tips y Notas</button>
    <dialog className="looks tips" ref={dialogo} aria-label="Tips y Notas" onKeyDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}>
      <div className="looks-bar"><h2>Tips y Notas</h2><button onClick={()=>dialogo.current.close()}>Cerrar ×</button></div>
      <ul><li>{boda.puntualidad}</li><li>Queremos que disfrutes de esta fiesta al máximo, por eso decidimos que sea un evento sólo para adultos.</li><li>{boda.fechaLimiteAsistencia ? `Confirmá tu asistencia hasta el ${boda.fechaLimiteAsistencia}.` : 'Confirmá tu asistencia cuando puedas.'}</li><li>Olvidarse de todo, y ¡¡¡a disfrutar!!!</li></ul>
    </dialog>
  </>;
}
function EjemplosVestimenta() {
  const dialogo = useRef(null);
  return <>
    <button className="action" aria-haspopup="dialog" onClick={() => dialogo.current.showModal()}>Ver ejemplos</button>
    <dialog ref={dialogo} className="looks" aria-label="Ejemplos de elegante sport" onKeyDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}>
      <div className="looks-bar"><span>Elegante sport</span><button autoFocus onClick={() => dialogo.current.close()}>Cerrar ×</button></div>
      <img className="looks-verano" src="/fotos/elegante-verano.webp" width="1024" height="1536" alt="Seis looks de verano: vestido terracota, traje oliva con camisa rosa, mono ciruela, blazer camel con pantalón negro, vestido verde y camisa bordó con pantalón topo."/>
    </dialog>
  </>
}
function Countdown(){const [now,set]=useState(null);useEffect(()=>{set(Date.now());const id=setInterval(()=>set(Date.now()),1000);return()=>clearInterval(id)},[]);const s=Math.max(0,Math.floor((Date.parse(boda.fecha)-(now??Date.parse(boda.fecha)))/1000));return <div className="count">{[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map((n,i)=><div key={i}><strong>{now===null?'—':String(n).padStart(2,'0')}</strong><small>{['días','horas','min','seg'][i]}</small></div>)}</div>}
function Formulario({tipo}){
 const [estado,set]=useState('');
 const [pendientes,mostrar]=useState([]);
 const enviando=estado==='Enviando…';
 async function enviar(e){
   e.preventDefault();
   if(enviando)return;
   const form=e.currentTarget;
   const datos={tipo,...Object.fromEntries(new FormData(form))};
   const avisos=avisosPara(datos);
   set('Enviando…');
   mostrar([]);
   let ventana;
   if(avisos.length){
     try {
       ventana=window.open('about:blank','_blank');
       if(ventana){ventana.opener=null;ventana.document.body.textContent='Guardando tu confirmación…'}
     } catch {ventana?.close();ventana=null}
   }
   let resultado;
   try{
     const r=await fetch('/api/respuestas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});
     if(!r.ok)throw Error();
     resultado=await r.json();
   }catch{
     ventana?.close();
     set('No se pudo guardar. Volvé a intentar.');
     return;
   }
   form.reset();
   const faltan=avisos.filter(a=>!resultado.aceptados?.includes(a.destino));
   mostrar(faltan);
   set(tipo==='musica'?'¡Anotamos tu canción!':avisos.length&&!faltan.length
     ?'¡Gracias! Guardamos tu respuesta y WhatsApp aceptó los dos avisos.'
     :'¡Gracias! Guardamos tu respuesta.');
   if(!faltan.length)ventana?.close();
   else if(ventana && !ventana.closed){
     try{ventana.location.replace(faltan[0].url)}catch{ventana.close()}
   }
 }
 return <form onSubmit={enviar}>
   <label>Tu nombre<input name="nombre" maxLength={200} placeholder="Ej. Sofi González" required disabled={enviando}/></label>
   {tipo==='musica'?<label>Canción y artista<input name="detalle" maxLength={200} placeholder="Ej. Perfect — Ed Sheeran" required disabled={enviando}/></label>
     :<label>Tu respuesta<select name="detalle" disabled={enviando}><option>Voy a estar</option><option>No puedo ir</option></select></label>}
   <button className="action" disabled={enviando}>{tipo==='musica'?'Enviar canción':'Confirmar respuesta'}</button>
   <span role="status">{estado}</span>
   {pendientes.length>0 && <div className="avisos-confirmacion">
     {pendientes.length===2?'Para avisarles a los dos, tocá Enviar en el chat de Sofi y después abrí el de Nico y enviá el mensaje.':'Falta un aviso. Abrí el chat y tocá Enviar.'}
     {pendientes.map(a=><a key={a.destino} href={a.url} target="_blank" rel="noreferrer">WhatsApp de {a.destino} ↗</a>)}
   </div>}
 </form>;
}
export default function Home(){
 const [variante,setVariante]=useState('vals');
 useEffect(()=>{setVariante(new URLSearchParams(window.location.search).get('pareja') === 'chibi' ? 'chibi' : 'vals')},[]);
 const [fase,setFase]=useState('carga');
 const video=useRef(null);
 const [copiado,setCopiado]=useState('');
 const cover=useRef(null), tarjeta=useRef(null), heading=useRef(null);
 useEffect(()=>{
   if(fase!=='abriendo') return;
   const libro=cover.current, panel=tarjeta.current;
   libro.style.transform='none';
   const r=libro.getBoundingClientRect();
   const inicio=`translate(${r.left}px,${r.top}px) scale(${r.width/panel.clientWidth},${r.height/panel.clientHeight})`;
   const zoom={duration:1250,delay:850,easing:'cubic-bezier(.65,0,.35,1)',fill:'both'};
   const animaciones=[
     panel.animate([{transform:inicio},{transform:'none'}],zoom),
     libro.querySelector('.book-cover').animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-165deg)'}],{duration:1100,easing:'ease-in-out',fill:'both'}),
     libro.animate([{transform:'none'},{transform:`translate(${-r.left}px,${-r.top}px) scale(${panel.clientWidth/r.width},${panel.clientHeight/r.height})` }],zoom)
   ];
   Promise.all(animaciones.map(a=>a.finished)).then(()=>setFase('abierta')).catch(()=>{});
   return ()=>animaciones.forEach(a=>a.cancel());
 },[fase]);
 useEffect(()=>{
   if(fase!=='abierta') return;
   heading.current?.focus({preventScroll:true});
   const root = tarjeta.current;
   const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
   const animaciones = new Set();
   const detener = inView(root.querySelectorAll('.tramo > h2, .recuerdos li, .fechas-eventos section, .count, .alias-regalo, .album-fiesta, .final-firma'), elemento => {
     if (preferencia.matches) return;
     const titulo = elemento.matches('h2');
     const entrada = animate(elemento, {
       opacity: [0, 1],
       transform: [titulo ? 'translateY(20px) scale(1)' : 'translateY(14px) scale(0.97)', 'translateY(0px) scale(1)']
     }, {duration: titulo ? .75 : .6, ease: [.22, 1, .36, 1]});
     animaciones.add(entrada);
     entrada.then(() => animaciones.delete(entrada));
   }, {root, amount: .12});
   return () => {
     detener();
     animaciones.forEach(entrada => entrada.cancel());
   };
 },[fase]);
 const secciones=[
 <HeroBoda key="a" heading={heading}/>,
 <Historia key="historia"/>,
 <Countdown key="b"/>,
 <div key="c" className="fechas-eventos">
   <section><h2>Civil</h2><time dateTime="2027-02-16T10:30:00-03:00">{boda.civilFecha}</time><p>{boda.civilHorario}<br/>{boda.civilLugar}</p></section>
   <section><h2>Fiesta</h2><time dateTime={boda.fecha}>{boda.fechaLarga}</time><p>{boda.fiestaHorario}<br/>{boda.salon}</p></section>
   <div className="puntualidad"><p>{boda.puntualidad}</p><Consejos/></div>
 </div>,
 <div key="f" className="ubicaciones">
   <div>
     <p className="nombre-salon">{boda.civilLugar}</p><p>{boda.civilDireccion}</p>
     <div className="links"><a href={boda.civilMaps} aria-label="Google Maps · Registro Civil de Morón" target="_blank" rel="noreferrer">Google Maps ↗</a></div>
   </div>
   <div>
     <p className="nombre-salon">{boda.salon}</p><p>{boda.fiestaDireccion}</p><div className="links"><a aria-label="Google Maps · Quinta Serrano" href={boda.googleMaps} target="_blank" rel="noreferrer">Google Maps ↗</a><a href={boda.waze} target="_blank" rel="noreferrer">Waze ↗</a></div></div>
 </div>,
 <div key="d" className="regalos">
   <p>El mejor regalo es compartir la mesa con vos.</p>
   <ListaRegalos/>
   <p>Si querés sumar un mimo para nuestra luna de miel, podés usar cualquiera de estos alias.</p>
   {boda.alias.map(alias=><div className="alias-regalo" key={alias}>
     <strong>{alias}</strong>
     <button className="action" aria-label={'Copiar alias '+alias} onClick={async()=>{
       try {await navigator.clipboard.writeText(alias);setCopiado('Alias copiado · '+alias)}
       catch {setCopiado('Seleccioná el alias '+alias+' para copiarlo')}
     }}>Copiar alias</button>
   </div>)}
   <span role="status">{copiado}</span>
 </div>,
 <div key="e"><p>¿Qué canción te haría salir a la pista? Ayudanos a escribir la banda sonora de esa noche.</p><Formulario tipo="musica"/></div>,
 <div key="vestimenta" className="vestimenta"><span className="lazo" aria-hidden="true">◇</span><strong>Elegante sport</strong><p>Un toque de fiesta, algo que te haga sentir vos y zapatos con los que bailarías hasta la última canción.</p><p><b>Por favor, no vengas de azul ni de blanco.</b></p><EjemplosVestimenta/></div>,
 <div key="fotos" className="album-fiesta">
    <p>Nos encantaría ver la noche a través de tus ojos.</p>
    <img src="/fotos/qr-fiesta.png" width="135" height="135" alt="Escaneá para subir fotos y videos de la fiesta"/>
    <div className="links">
      <a href="/fotos-fiesta" target="_blank" rel="noreferrer">Subir fotos</a>
      <a href="/album-fiesta" target="_blank" rel="noreferrer">Ver álbum</a>
    </div>
    <small>Para subir fotos y videos necesitás una cuenta de Google. Cualquiera con el enlace al álbum podrá verlos.</small>
    <Hashtag/>
  </div>,
 <div key="asistencia"><p>Esperamos tu confirmación. ¡Nos hace mucha ilusión compartirlo con vos!</p><Formulario tipo="asistencia"/>
   <a className="contacto-sofi" href={'https://wa.me/'+boda.telefonoSofi.replace(/\D/g,'')+'?text='+encodeURIComponent('¡Hola, Sofi! Te escribo por la confirmación de asistencia al casamiento.')} target="_blank" rel="noreferrer">
     Escribile a Sofi por WhatsApp
     <span>{boda.telefonoSofi}</span>
   </a>
   <footer><strong className="final-firma">Sofi y Nico</strong>{variante === 'chibi' && <p className="credito-modelo"><a href="https://sketchfab.com/3d-models/pareja-de-novios-chibi-a61973cd37844bc691739fa2574edc59">Pareja de novios chibi</a> de <a href="https://sketchfab.com/cesar.ruizdiaz">cesar.ruizdiaz</a> en Sketchfab</p>}</footer></div>
 ];
 return <main className="invitacion-scroll">
   <Bienvenida video={video} entrar={()=>setFase('portada')}/>
   {fase!=='abierta' && <div className={'entrada '+fase} inert={fase==='carga'}><Portada cover={cover} video={video} abriendo={fase==='abriendo'} abrir={()=>setFase(matchMedia('(prefers-reduced-motion: reduce)').matches?'abierta':'abriendo')}/></div>}
   {(fase==='abriendo'||fase==='abierta') && <div ref={tarjeta} className={'tarjeta '+fase} inert={fase!=='abierta'}>
     <div className="papel-continuo">{secciones.map((contenido,i)=><section data-seccion={i} tabIndex={-1} key={titulos[i]} id={'seccion-'+(anclas[contenido.key] ?? i)} className={'tramo pagina-'+i}>
       {i!==0 && <h2>{titulos[i]}</h2>}{contenido}
     </section>)}</div>
     {fase==='abierta' && <Navegacion/>}
   </div>}
   {fase==='abierta' && <Vals tarjeta={tarjeta} variante={variante}/>}
 </main>;
}
