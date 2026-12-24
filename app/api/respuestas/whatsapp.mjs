import {avisosPara} from '../../avisos.mjs';

export async function notificar(respuesta, config=process.env, enviar=fetch) {
  const {WA_TOKEN,WA_PHONE_ID,WA_TEMPLATE,WA_VERSION,WA_LANGUAGE}=config;
  if(!WA_TOKEN || !WA_PHONE_ID || !WA_TEMPLATE || !WA_LANGUAGE || !/^v\d+\.\d+$/.test(WA_VERSION)) return [];
  const resultados=await Promise.allSettled(avisosPara(respuesta).map(async ({numero,destino})=>{
    const res=await enviar('https://graph.facebook.com/'+WA_VERSION+'/'+WA_PHONE_ID+'/messages',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(6500),
      headers:{Authorization:'Bearer '+WA_TOKEN,'Content-Type':'application/json'},
      body:JSON.stringify({messaging_product:'whatsapp',to:numero,type:'template',
        template:{name:WA_TEMPLATE,language:{code:WA_LANGUAGE},components:[
          {type:'body',parameters:[{type:'text',text:respuesta.nombre.trim().replace(/\s+/g,' ')}]}
        ]}})
    });
    if(res.ok && (await res.json()).messages?.[0]?.id) return destino;
  }));
  return resultados.filter(r=>r.status==='fulfilled' && r.value).map(r=>r.value);
}
