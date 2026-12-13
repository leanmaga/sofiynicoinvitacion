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
  function trazo(padre,color,puntos,radio) {
    const curva=new THREE.CatmullRomCurve3(puntos.map(p=>new THREE.Vector3(...p)));
    const tubo=new THREE.Mesh(new THREE.TubeGeometry(curva,18,radio,7,false),materiales.get(color));
    padre.add(tubo);
  }
  const marfil='#fff4e6', traje='#253448', rosa='#bb6977';
  function persona(novia) {
    const piel=novia?'#dfac95':'#d5a28a';
    const pelo=novia?'#3c2b32':'#352729';
    const lado=novia ? -1 : 1;
    const cuerpo=articulacion(grupo,lado*.28,0,0);
    cuerpo.rotation.y=-lado*1.15;
    const cabeza=articulacion(cuerpo,0,1.19,0);
    const alturaCara=novia?.264:.278;
    ovalo(cabeza,piel,0,0,0,.255,alturaCara,.231);
    for(const signo of [-1,1]) {
      ovalo(cabeza,piel,signo*.246,-.012,-.004,.043,.062,.03);
      ovalo(cabeza,'#382b2e',signo*.096,.009,.213,novia?.034:.031,novia?.031:.026,.018);
      ovalo(cabeza,'#fffaf1',signo*.096-.008,.019,.23,.008,.008,.004);
      ovalo(cabeza,pelo,signo*.098,.069,.211,.052,novia?.009:.014,.011).rotation.z=signo*.10;
    }
    ovalo(cabeza,piel,0,-.035,.223,novia?.030:.036,.036,.029);
    const labios=novia?'#af6269':'#a46a65';
    ovalo(cabeza,labios,0,-.102,.212,.018,.008,.006);
    trazo(cabeza,labios,[[-.050,-.09,.207],[0,-.102,.215],[.05,-.087,.207]],.006);
    // La inclinación deja la frente libre y cubre la nuca durante el giro.
    const casco=new THREE.Mesh(new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,novia?1.16:1.74),materiales.get(pelo));
    if (novia) {
      casco.scale.set(.258,alturaCara+.006,.235);
      casco.rotation.x=-.19;
    } else {
      casco.scale.set(.278,.327,.266);
      casco.rotation.x=-.61;
      ovalo(cabeza,pelo,0,.026,-.114,.258,.241,.149);
      for (const lado of [-1,1]) {
        ovalo(cabeza,pelo,lado*.228,.098,.045,.052,.132,.105).rotation.z=lado*.21;
      }
      // Flequillo con raya lateral y mechones superpuestos.
      ovalo(cabeza,pelo,-.066,.221,.121,.202,.099,.121).rotation.z=.42;
      ovalo(cabeza,'#422e2b',-.036,.238,.155,.172,.070,.092).rotation.z=.39;
      ovalo(cabeza,pelo,.166,.183,.099,.086,.129,.107).rotation.z=.54;
    }
    cabeza.add(casco);
    ovalo(cuerpo,novia?marfil:traje,0,.78,0,.17,.245,.125);
    let falda;
    if(novia) {
      falda=articulacion(cuerpo,0,.67,0);
      const perfil=[[.09,.03],[.14,-.09],[.19,-.22],[.265,-.40],[.30,-.48],[.28,-.49]];
      const vestido=new THREE.Mesh(new THREE.LatheGeometry(perfil.reverse().map(([r,y])=>new THREE.Vector2(r,y)),48),materiales.get(marfil));
      falda.add(vestido);
      ovalo(cuerpo,'#ccaa90',0,.67,0,.142,.023,.111);
      ovalo(cabeza,pelo,0,-.074,-.125,.259,.32,.154);
      for(const signo of [-1,1]){
        const mechon=ovalo(cabeza,pelo,signo*.206,-.041,.04,.083,.25,.115);
        mechon.rotation.z=signo*.13;
        trazo(cabeza,pelo,[[.034,.251,.085],[signo*.105,.202,.143],[signo*.19,.115,.156],[signo*.225,-.03,.127]],.029);
        ovalo(cabeza,'#ead3ab',signo*.24,-.083,.055,.016,.021,.014);
      }
      // El velo cae por detrás y conserva visible la raya del cabello.
      ovalo(cabeza,'#f1e5dc',0,-.17,-.246,.209,.329,.049);
      for(let i=0;i<3;i++) ovalo(cabeza,marfil,-.218+i*.021,.103+i*.02,.137,.018,.018,.015);
    } else {
      ovalo(cuerpo,marfil,0,.865,.106,.073,.111,.027);
      for(const signo of [-1,1]) {
        ovalo(cuerpo,'#35465d',signo*.078,.855,.10,.031,.094,.026).rotation.z=-signo*.40;
      }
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
