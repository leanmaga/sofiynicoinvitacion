'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { crearNovios } from './novios';
import { boda } from './datos';

function ParejaLocal({tarjeta}) {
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
    let bailarines, inicio;
    const baile = new THREE.Group();
    escena.add(baile);

    let activo = true;
    function liberar(objeto) {
      objeto.traverse(m => {m.geometry?.dispose(); for(const mat of [].concat(m.material || [])) { mat.map?.dispose(); mat.dispose(); }});
    }
    const reposo = matchMedia('(prefers-reduced-motion: reduce)');
    const movil = matchMedia('(max-width:700px)');
    function dibujar(t = performance.now()) {
      inicio ??= t;
      const tiempo = reposo.matches ? 0 : (t-inicio)/1000;
      const compas = tiempo * Math.PI;
      bailarines?.animar(tiempo);
      baile.rotation.y = movil.matches ? compas / 5 + .08 * Math.sin(compas)
        : bailarines ? .2 : .32 * Math.sin(compas / 3) + 2*Math.PI*THREE.MathUtils.smootherstep(tiempo % 12, 6, 11);
      baile.rotation.z = (movil.matches ? .015 : .036) * Math.sin(compas);
      baile.position.x = movil.matches ? 0 : .065 * Math.sin(compas);
      baile.position.y = .026 * Math.sin(compas)**2;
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
    async function cargarPareja() {
      const [modelo, textura] = await Promise.allSettled([
        new GLTFLoader().loadAsync(boda.modeloPareja),
        new THREE.TextureLoader().loadAsync('/modelos/novios.jpg')
      ]);
      const objeto = modelo.value?.scene;
      const mapa = textura.value;
      const caja = objeto && new THREE.Box3().setFromObject(objeto);
      if (!activo || !mapa || !caja || !(caja.max.y > caja.min.y)) {
        if (objeto) liberar(objeto);
        mapa?.dispose();
        if (!activo) return;
        bailarines = crearNovios();
        baile.add(bailarines.grupo);
      } else {
        mapa.flipY = false;
        // Evita que el fondo del atlas se mezcle con los bordes del traje al reducirlo.
        mapa.generateMipmaps = false;
        mapa.minFilter = THREE.LinearFilter;
        mapa.colorSpace = THREE.SRGBColorSpace;
        objeto.traverse(m => {
          if (m.isMesh) m.material.map = mapa;
        });
        const centro = caja.getCenter(new THREE.Vector3());
        const escala = 1.75 / (caja.max.y - caja.min.y);
        objeto.scale.setScalar(escala);
        objeto.position.set(-centro.x,-caja.min.y,-centro.z).multiplyScalar(escala);
        baile.add(objeto);
      }
      inicio = undefined;
      movimiento();
    }
    cargarPareja();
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
  },[tarjeta]);
  return <div ref={panel} className="figura-local"/>;
}

export default function Vals({tarjeta, variante}) {
  const panel = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const nodo = panel.current;
    const reposo = matchMedia('(prefers-reduced-motion: reduce)');
    const contenedor = tarjeta.current;
    const papel = contenedor.querySelector('.papel-continuo');
    const cuenta = papel.querySelector('[data-seccion="2"]');
    const linea = papel.querySelector('.recuerdos');
    const movil = matchMedia('(max-width:700px)');
    const paradas = Array.from(papel.children).flatMap(seccion => {
      const fotos = seccion.querySelectorAll('.recuerdos li');
      return fotos.length ? Array.from(fotos) : [seccion];
    });
    let centros = [];
    let ancho = 0, alto = 0, eje = 0;
    function ubicar() {
      const distanciaCuenta = cuenta.getBoundingClientRect().top - contenedor.getBoundingClientRect().bottom;
      setVisible(distanciaCuenta > 0);
      nodo.style.opacity = reposo.matches ? (distanciaCuenta > 0 ? '1' : '0')
        : String(THREE.MathUtils.smoothstep(distanciaCuenta, 0, 90));
      const inicio = Math.max(0, 1 - contenedor.scrollTop / (contenedor.clientHeight * .85));
      contenedor.classList.toggle('en-jardin', inicio > .6);
      if (distanciaCuenta <= 0) return;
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
      const altura = movil.matches ? .55 : reposo.matches ? base : base - (angosto ? .065 : .32) * cruce;
      const destino = movil.matches ? eje - nodo.offsetWidth / 2 : ancho * lado;
      const x = destino + (ancho / 2 - destino) * inicio;
      const escala = 1 + inicio * (Math.min(1.65, contenedor.clientHeight * .31 / nodo.offsetHeight) - 1);
      const pista = Math.max(510,contenedor.clientHeight) * .765 - nodo.offsetHeight / 2;
      const y = alto * altura + (pista - alto * altura) * inicio;
      nodo.style.transform = `translate3d(${x}px,${y}px,0) scale(${escala})`;
    }
    function medir() {
      eje = linea.getBoundingClientRect().left + parseFloat(getComputedStyle(linea,'::before').left);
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
    {!visible ? null : variante === 'chibi' ? <iframe title="Pareja de novios chibi" tabIndex={-1} allow="autoplay; fullscreen"
      src="https://sketchfab.com/models/a61973cd37844bc691739fa2574edc59/embed?autostart=1&transparent=1&ui_controls=0&ui_infos=0&ui_hint=0&ui_stop=0" /> : <ParejaLocal tarjeta={tarjeta}/>}
  </div>;
}
