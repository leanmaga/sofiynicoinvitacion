import * as THREE from 'three';

export function crearNovios() {
  const grupo = new THREE.Group();
  const esfera = new THREE.SphereGeometry(1, 24, 18);
  const materiales = new Map();
  function ovalo(padre, color, x, y, z, rx, ry, rz) {
    if (!materiales.has(color)) materiales.set(color, new THREE.MeshStandardMaterial({color, roughness:.73}));
    const pieza = new THREE.Mesh(esfera, materiales.get(color));
    pieza.position.set(x,y,z);
    pieza.scale.set(rx,ry,rz);
    padre.add(pieza);
    return pieza;
  }
  function articulacion(padre,x,y,z) {
    const parte = new THREE.Group();
    padre.add(parte);
    parte.position.set(x,y,z);
    return parte;
  }
  const piel='#e2aa88', pelo='#503633', marfil='#fff4dc', traje='#324653', rosa='#bb6977';
  function persona(novia) {
    const lado=novia ? -1 : 1;
    const cuerpo=articulacion(grupo,lado*.28,0,0);
    cuerpo.rotation.y=-lado*1.15;
    const cabeza=articulacion(cuerpo,0,1.19,0);
    ovalo(cabeza,piel,0,0,0,.263,.267,.24);
    ovalo(cabeza,pelo,0,.13,-.035,.265,.166,.237);
    for (const signo of [-1,1]) {
      ovalo(cabeza,'#332726',signo*.095,.007,.218,.025,.036,.016);
      ovalo(cabeza,'#fffaf1',signo*.095-.006,.019,.232,.008,.009,.006);
      ovalo(cabeza,'#d58a7d',signo*.139,-.051,.199,.041,.014,.009);
    }
    const labios=ovalo(cabeza,'#a66158',0,-.084,.219,.032,.009,.008);
    labios.rotation.z=.08;
    ovalo(cuerpo,novia?marfil:traje,0,.78,0,.17,.245,.125);
    let falda;
    if(novia) {
      falda=articulacion(cuerpo,0,.67,0);
      ovalo(falda,marfil,0,-.22,0,.26,.30,.24);
      ovalo(falda,'#f4dfc4',0,-.39,-.015,.302,.15,.27);
      ovalo(cabeza,pelo,0,.19,-.19,.14,.14,.12);
      ovalo(cabeza,'#f1e5dc',0,-.06,-.22,.197,.35,.075);
      for(let i=-2;i<=2;i++) ovalo(cabeza,marfil,i*.062,.209,.11,.036,.033,.031);
    } else {
      ovalo(cuerpo,marfil,0,.865,.106,.073,.111,.027);
      for(const signo of [-1,1]) ovalo(cuerpo,rosa,signo*.029,.938,.127,.031,.019,.015);
    }
    const piernas=[], brazos=[];
    for(const signo of [-1,1]) {
      const cadera=articulacion(cuerpo,signo*.078,.58,0);
      ovalo(cadera,novia?piel:traje,0,-.224,0,.062,.247,.065);
      ovalo(cadera,novia?'#c39b79':'#383039',0,-.492,.035,.068,.056,.11);
      piernas.push(cadera);
      const hombro=articulacion(cuerpo,signo*.146,.883,0);
      ovalo(hombro,novia?piel:traje,signo*.03,-.051,.078,.051,.060,.12).rotation.x=.44;
      ovalo(hombro,novia?piel:traje,signo*.048,-.031,.197,.043,.051,.091).rotation.x=-.48;
      ovalo(hombro,piel,signo*.048,0,.27,.043,.044,.048);
      brazos.push(hombro);
    }
    return {cuerpo,cabeza,falda,piernas,brazos,lado};
  }
  const novios=[persona(true),persona(false)];
  function animar(segundos) {
    const pulso=segundos*1.5;
    const compas=pulso*2*Math.PI/3;
    for(const {cuerpo,cabeza,falda,piernas,brazos,lado} of novios) {
      cuerpo.position.y=.026*(1-Math.cos(compas));
      cuerpo.position.z=lado*.036*Math.sin(compas);
      cuerpo.rotation.z=lado*.028+.035*Math.sin(compas);
      cabeza.rotation.z=-cuerpo.rotation.z*.65;
      cabeza.rotation.y=.065*Math.sin(compas+lado*.3);
      piernas.forEach((pierna,i)=>{
        const paso=pulso*Math.PI+i*Math.PI+(lado>0?Math.PI:0);
        pierna.rotation.x=.31*Math.sin(paso);
        pierna.rotation.z=.055*Math.sin(compas+i*Math.PI);
      });
      brazos.forEach(brazo=>{brazo.rotation.x=-.15+.085*Math.sin(compas)});
      if(falda) falda.rotation.z=.055*Math.sin(compas-.45);
    }
    grupo.rotation.y=compas*.36;
  }
  return {grupo,animar};
}
