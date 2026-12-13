'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export default function Alianza({ visible }) {
  const lienzo = useRef(null);
  const [lista, mostrar] = useState(false);

  useEffect(() => {
    const canvas = lienzo.current;
    let render;
    try {
      render = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }
    render.setSize(320, 320, false);
    render.toneMapping = THREE.ACESFilmicToneMapping;
    render.toneMappingExposure = 1.35;
    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(32, 1, .1, 12);
    camara.position.z = 4.9;
    const estudio = new RoomEnvironment();
    const generador = new THREE.PMREMGenerator(render);
    const reflejos = generador.fromScene(estudio);
    estudio.dispose();
    generador.dispose();
    escena.environment = reflejos.texture;
    const luz = new THREE.DirectionalLight(0xfff3d9, 3);
    luz.position.set(-2, 4, 3);
    escena.add(luz);

    const reposo = matchMedia('(prefers-reduced-motion: reduce)');
    let activo = true;
    let anillo;
    let cuadro;
    let ultimo = 0;
    function dibujar(t) {
      const tiempo = reposo.matches ? 0 : t / 1000;
      anillo.rotation.set(.26 + .12 * Math.sin(tiempo), .69 * Math.sin(tiempo * .85), -.22);
      anillo.position.y = .055 * Math.sin(tiempo * 1.6);
      render.render(escena, camara);
    }
    function animar(t) {
      if (t - ultimo >= 33) {
        dibujar(t);
        ultimo = t;
      }
      cuadro = requestAnimationFrame(animar);
    }
    function actualizar() {
      cancelAnimationFrame(cuadro);
      if (!anillo || document.hidden) return;
      dibujar(0);
      if (!reposo.matches && canvas.closest('.entrada.portada')) cuadro = requestAnimationFrame(animar);
    }
    const observador = new MutationObserver(actualizar);
    observador.observe(canvas.closest('.entrada'), {attributes:true, attributeFilter:['class']});
    function liberar(modelo) {
      modelo.traverse(pieza => {
        if (!pieza.isMesh) return;
        pieza.geometry.dispose();
        pieza.material.dispose();
      });
    }
    new GLTFLoader().load('/modelos/alianza.glb', ({scene}) => {
      if (!activo) return liberar(scene);
      anillo = scene;
      escena.add(anillo);
      actualizar();
      mostrar(true);
    }, undefined, () => mostrar(false));
    reposo.addEventListener('change', actualizar);
    document.addEventListener('visibilitychange', actualizar);
    return () => {
      activo = false;
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      reposo.removeEventListener('change', actualizar);
      document.removeEventListener('visibilitychange', actualizar);
      if (anillo) liberar(anillo);
      reflejos.dispose();
      render.dispose();
    };
  }, []);

  return <span className={lista ? 'alianza' : 'anillos'} aria-hidden="true">
    <canvas ref={lienzo} hidden={!lista}/>
    {lista && visible && <span className="destello-alianza">✦</span>}
  </span>;
}
