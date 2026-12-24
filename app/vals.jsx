'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { crearNovios } from './novios';
import { boda } from './datos';

function figuraProvisional() {
  const grupo = new THREE.Group();
  function pieza(forma, color, x, y, z, inclinacion = 0) {
    const malla = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({color}));
    malla.position.set(x, y, z);
    malla.rotation.z = inclinacion;
    grupo.add(malla);
    return malla;
  }
  const piel = '#c89372', traje = '#39423f', vestido = '#fff6df';
  pieza(new THREE.CylinderGeometry(.14,.48,.9,32),vestido,-.27,.45,0);
  pieza(new THREE.CylinderGeometry(.15,.13,.35,24),vestido,-.27,1.03,0);
  pieza(new THREE.CylinderGeometry(.19,.14,.58,24),traje,.25,.99,0);
  for (const x of [.16,.34]) pieza(new THREE.CylinderGeometry(.077,.065,.72,16),traje,x,.36,0);
  for (const [x,y] of [[-.27,1.38],[.25,1.49]]) {
    pieza(new THREE.SphereGeometry(.16,24,20),piel,x,y,0);
    pieza(new THREE.SphereGeometry(.165,24,20,0,Math.PI*2,0,1.32),'#593d32',x,y+.025,0);
  }
  pieza(new THREE.SphereGeometry(.1,16,12),'#593d32',-.37,1.44,-.09);
  pieza(new THREE.CylinderGeometry(.055,.055,.4,12),piel,-.12,1.16,.12,-.95);
  pieza(new THREE.CylinderGeometry(.068,.056,.39,12),traje,.11,1.19,.12,.98);
  return grupo;
}

function ParejaLocal({vals, tarjeta}) {
  const panel = useRef(null);
  useEffect(() => {
    const nodo = panel.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({alpha:true,antialias:true}); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio * 1.5,2));
    nodo.appendChild(renderer.domElement);
    const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(32,1,.1,20);
    camara.position.set(0,1.5,3.9);
    camara.lookAt(0,.84,0);
    escena.add(new THREE.HemisphereLight(0xfff5e5,0x998c85,2));
    const luz = new THREE.DirectionalLight(0xffefd5,2);
    luz.position.set(3,5,4);
    escena.add(luz);
    const bailarines = vals ? crearNovios() : null;
    const baile = new THREE.Group(), pareja = bailarines?.grupo ?? figuraProvisional();
    escena.add(baile);
    baile.add(pareja);
    let activo = true;
    function liberar(objeto) {
      objeto.traverse(m => {m.geometry?.dispose(); for(const mat of [].concat(m.material || [])) mat.dispose();});
    }
    const reposo = matchMedia('(prefers-reduced-motion: reduce)');
    function dibujar(t = 0) {
      if (bailarines) bailarines.animar(t/1000);
      baile.rotation.y = reposo.matches || vals ? .2 : t*.00055;
      baile.rotation.z = reposo.matches ? 0 : .035*Math.sin(t*.002);
      renderer.render(escena,camara);
    }
    const contenedor = tarjeta.current;
    function pasoManual() {
      if (reposo.matches && !document.hidden) dibujar(contenedor.scrollTop * 2);
    }
    function movimiento() {
      renderer.setAnimationLoop(reposo.matches || document.hidden ? null : dibujar);
      if (reposo.matches) pasoManual();
      else dibujar();
    }
    contenedor.addEventListener('scroll', pasoManual, {passive:true});
    const tamano = new ResizeObserver(() => {
      renderer.setSize(nodo.clientWidth,nodo.clientHeight);
      camara.aspect=nodo.clientWidth/nodo.clientHeight;
      camara.updateProjectionMatrix();
      if (reposo.matches) pasoManual();
      else dibujar();
    });
    tamano.observe(nodo);
    if (!vals && boda.modeloPareja) new OBJLoader().load(boda.modeloPareja, objeto => {
      if (!activo) { liberar(objeto); return; }
      const caja = new THREE.Box3().setFromObject(objeto);
      const alto = caja.max.y-caja.min.y;
      if (!(alto>0)) { liberar(objeto); return; }
      const centro = caja.getCenter(new THREE.Vector3());
      objeto.scale.setScalar(1.68/alto);
      objeto.position.set(-centro.x,-caja.min.y,-centro.z).multiplyScalar(1.68/alto);
      baile.remove(pareja);
      liberar(pareja);
      baile.add(objeto);
      dibujar();
    },undefined,()=>{});
    movimiento();
    reposo.addEventListener('change',movimiento);
    document.addEventListener('visibilitychange',movimiento);
    return () => {
      activo=false;
      contenedor.removeEventListener('scroll', pasoManual);
      reposo.removeEventListener('change',movimiento);
      document.removeEventListener('visibilitychange',movimiento);
      tamano.disconnect();
      renderer.setAnimationLoop(null);
      liberar(escena);
      renderer.dispose();
      renderer.domElement.remove();
    };
  },[vals, tarjeta]);
  return <div ref={panel} className="figura-local"/>;
}

export default function Vals({tarjeta, variante}) {
  const panel = useRef(null);
  useEffect(() => {
    const nodo = panel.current;
    const reposo = matchMedia('(prefers-reduced-motion: reduce)');
    const contenedor = tarjeta.current;
    const papel = contenedor.querySelector('.papel-continuo');
    const paradas = Array.from(papel.children).flatMap(seccion => {
      const fotos = seccion.querySelectorAll('.recuerdos li');
      return fotos.length ? Array.from(fotos) : [seccion];
    });
    let centros = [];
    let ancho = 0, alto = 0;
    function ubicar() {
      const centro = contenedor.scrollTop + contenedor.clientHeight / 2;
      let tramo = centros.findIndex(y => y >= centro);
      if (tramo < 0) tramo = centros.length - 1;
      const anterior = Math.max(0, tramo - 1);
      const distancia = centros[tramo] - centros[anterior];
      const avance = distancia ? THREE.MathUtils.clamp((centro - centros[anterior]) / distancia, 0, 1) : 0;
      const fase = anterior + avance;
      const lado = (1 - Math.cos(Math.PI * fase)) / 2;
      const cruce = Math.sin(Math.PI * fase) ** 2;
      const angosto = contenedor.clientWidth < 1050;
      const base = angosto ? .082 : .58;
      const altura = reposo.matches ? base : base - (angosto ? .065 : .32) * cruce;
      const inicio = Math.max(0, 1 - contenedor.scrollTop / (contenedor.clientHeight * .85));
      const x = ancho * (lado + (.5 - lado) * inicio);
      const escala = 1 + inicio * (Math.min(1.65, contenedor.clientHeight * .31 / nodo.offsetHeight) - 1);
      const pista = Math.max(510,contenedor.clientHeight) * .765 - nodo.offsetHeight / 2;
      const y = alto * altura + (pista - alto * altura) * inicio;
      contenedor.classList.toggle('en-jardin', inicio > .6);
      nodo.style.transform = `translate3d(${x}px,${y}px,0) scale(${escala})`;
    }
    function medir() {
      // Las entradas de Motion transforman las fotos sin alterar su posición de diseño.
      centros = paradas.map(el => {
        let y = el.offsetHeight / 2;
        for (let padre = el; padre && padre !== contenedor; padre = padre.offsetParent) {
          y += padre.offsetTop;
        }
        return y;
      });
      ancho = Math.max(0, contenedor.clientWidth - nodo.offsetWidth);
      alto = Math.max(0, contenedor.clientHeight - nodo.offsetHeight);
      ubicar();
    }
    contenedor.addEventListener('scroll', ubicar, {passive:true});
    const recorrido = new ResizeObserver(medir);
    [contenedor, papel, nodo, ...paradas].forEach(el => recorrido.observe(el));
    medir();
    reposo.addEventListener('change', ubicar);
    return () => {
      recorrido.disconnect();
      reposo.removeEventListener('change', ubicar);
      contenedor.removeEventListener('scroll', ubicar);
    };
  },[tarjeta]);
  return <div ref={panel} className="pareja-vals" aria-hidden="true">
    {variante === 'chibi' ? <iframe title="Pareja de novios chibi" tabIndex={-1} allow="autoplay; fullscreen"
      src="https://sketchfab.com/models/a61973cd37844bc691739fa2574edc59/embed?autostart=1&transparent=1&ui_controls=0&ui_infos=0&ui_hint=0&ui_stop=0" /> : <ParejaLocal vals={variante === 'vals'} tarjeta={tarjeta}/>}
  </div>;
}
