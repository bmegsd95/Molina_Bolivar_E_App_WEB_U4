const { API_URL, DEMO_TOKEN } = process.env
if (!API_URL || !DEMO_TOKEN) throw Error('Configura API_URL y DEMO_TOKEN')
const tiempos=[]
for(let i=0;i<20;i++) {
 const inicio=performance.now()
 const r=await fetch(`${API_URL.replace(/\/$/,'')}/tareas`,{headers:{Authorization:`Bearer ${DEMO_TOKEN}`},signal:AbortSignal.timeout(15000)})
 await r.arrayBuffer()
 if(!r.ok) throw Error(`HTTP ${r.status}`)
 tiempos.push(performance.now()-inicio)
}
tiempos.sort((a,b)=>a-b)
console.log(JSON.stringify({solicitudes:tiempos.length,mediana_ms:(tiempos[9]+tiempos[10])/2,p95_ms:tiempos[18]},null,2))
