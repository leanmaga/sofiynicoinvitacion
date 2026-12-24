'use client';
import {useEffect, useRef, useState} from 'react';
import './bienvenida.css';

export const fotosHistoria = ['galeria1.jpg','galeria2.jpg','galeria3.jpg','galeria4.jpg','galeria5.JPG','galeria6.jpg','galeria7.jpg'];
const imagenes = [...fotosHistoria, 'qr-fiesta.png', 'elegante-verano.webp', 'flores2.png', 'ramo%20de%20flores.png'];
const total = imagenes.length + 2;

export default function Bienvenida({video, entrar}) {
  const audio = useRef(null);
  const panel = useRef(null);
  const mezcla = useRef(null);
  const [cargados, setCargados] = useState(0);
  const [intento, setIntento] = useState(0);
  const [error, setError] = useState(false);
  const [listo, setListo] = useState(false);
  const [dentro, setDentro] = useState(false);
  const [sonando, setSonando] = useState(false);
  const [volumen, setVolumen] = useState(.5);
  const [mensaje, setMensaje] = useState('');
  const porcentaje = Math.floor(cargados * 100 / total);

  useEffect(() => {
    const controlador = new AbortController();
    const {signal} = controlador;
    const tapa = video.current;
    let url;
    let activo = true;
    const limite = setTimeout(() => controlador.abort(), 90000);
    function sumar() {
      if (activo && !signal.aborted) setCargados(n => n + 1);
    }
    async function cargarVideo() {
      const respuesta = await fetch('/fotos/video1.mp4', {signal});
      if (!respuesta.ok) throw new Error('Video');
      const archivo = await respuesta.blob();
      if (!activo || signal.aborted) return;
      url = URL.createObjectURL(archivo);
      await new Promise((resolve, reject) => {
        tapa.addEventListener('loadeddata', resolve, {once:true, signal});
        tapa.addEventListener('error', reject, {once:true, signal});
        tapa.src = url;
        tapa.load();
      });
      sumar();
    }
    const jardin = matchMedia("(orientation: portrait)").matches ? "jardin-vertical.webp" : "jardin.webp";
    const tareas = [...imagenes,jardin].map(async nombre => {
      const imagen = new Image();
      imagen.src = '/fotos/' + nombre;
      await imagen.decode();
      sumar();
    });
    signal.addEventListener('abort', () => { if (activo) setError(true); });
    Promise.all([...tareas, cargarVideo()]).catch(() => controlador.abort()).finally(() => clearTimeout(limite));
    return () => {
      activo = false;
      clearTimeout(limite);
      controlador.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [intento, video]);

  useEffect(() => {
    if (cargados !== total) return;
    const espera = setTimeout(() => setListo(true), 450);
    return () => clearTimeout(espera);
  }, [cargados]);

  useEffect(() => {
    function cerrar(evento) {
      if (panel.current && !panel.current.contains(evento.target)) panel.current.open = false;
    }
    document.addEventListener('pointerdown', cerrar);
    return () => {
      document.removeEventListener('pointerdown', cerrar);
      mezcla.current?.contexto.close();
    };
  }, []);

  async function reproducir() {
    const pista = audio.current;
    try {
      if (!mezcla.current && window.AudioContext) {
        const contexto = new AudioContext();
        const ganancia = contexto.createGain();
        contexto.createMediaElementSource(pista).connect(ganancia).connect(contexto.destination);
        mezcla.current = {contexto, ganancia};
      }
      if (mezcla.current) {
        mezcla.current.ganancia.gain.value = volumen;
        await Promise.all([mezcla.current.contexto.resume(), pista.play()]);
      } else {
        pista.volume = volumen;
        await pista.play();
      }
      setMensaje('');
    } catch {
      setMensaje('No se pudo iniciar la música. Volvé a intentar.');
      if (panel.current) panel.current.open = true;
    }
  }
  function comenzar(conMusica) {
    if (conMusica) reproducir();
    video.current.play().catch(() => {});
    setDentro(true);
    entrar();
  }
  function ajustar(evento) {
    const nivel = Number(evento.target.value);
    setVolumen(nivel);
    if (mezcla.current) mezcla.current.ganancia.gain.value = nivel;
    else audio.current.volume = nivel;
  }
  return <>
    <audio ref={audio} src="/casamiento.mp3" loop preload="none" onPlaying={()=>setSonando(true)} onPause={()=>setSonando(false)}/>
    {!dentro ? <div className="bienvenida">
      <div className="bienvenida-interior">
        <div className="iniciales-carga" aria-label="Sofi y Nico">
          <span aria-hidden="true">S <span className="ampersand">&amp;</span> N</span>
          <span aria-hidden="true" style={{clipPath:'inset('+(100-porcentaje)+'% 0 0)'}}>S <span className="ampersand">&amp;</span> N</span>
        </div>
        {error ? <div role="alert"><p>No se pudo cargar la invitación.</p><button onClick={()=>{
          setCargados(0);
          setError(false);
          setIntento(n=>n+1);
        }}>Volver a intentar</button></div> : !listo ?
          <div className="porcentaje" role="progressbar" aria-label="Cargando fotos y video" aria-valuenow={porcentaje}>{porcentaje}%</div> :
          <div className="bienvenida-opciones">
            <button onClick={()=>comenzar(true)}>♪ Continuar con música</button>
            <button onClick={()=>comenzar(false)}>Continuar sin música</button>
          </div>}
      </div>
    </div> : <details className="audio-tarjeta" ref={panel} onKeyDown={e=>{
      if (e.key==='Escape') {
        panel.current.open=false;
        panel.current.querySelector('summary').focus();
      }
    }}>
      <summary className="musica">{sonando?'♫ Música':'♪ Música'}</summary>
      <div className="musica-panel">
        <button onClick={()=>sonando?audio.current.pause():reproducir()}>{sonando?'Pausar música':'Reproducir música'}</button>
        <label>Volumen · {Math.round(volumen*100)}%
          <input type="range" aria-label="Volumen de la música" min="0" max="1" step="0.01" value={volumen} onChange={ajustar}/>
        </label>
        {mensaje && <span role="status">{mensaje}</span>}
      </div>
    </details>}
  </>;
}
