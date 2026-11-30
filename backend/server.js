import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import pg from 'pg'
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { validar } from './validation.js'
const { DATABASE_URL, FRONTEND_URL, DEMO_TOKEN, PORT = '3000', NODE_ENV } = process.env
if (!DATABASE_URL || !FRONTEND_URL || !DEMO_TOKEN || DEMO_TOKEN.length < 16) throw Error('Configura DATABASE_URL, FRONTEND_URL y DEMO_TOKEN (mínimo 16 caracteres)')
const pool = new pg.Pool({ connectionString: DATABASE_URL, max: 5, connectionTimeoutMillis: 5000, statement_timeout: 5000 })
pool.on('error', e => console.error(JSON.stringify({ evento: 'db_error', codigo: e.code })))
const app = express()
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
app.use((req,res,next) => { const inicio = performance.now(); res.on('finish', () => console.log(JSON.stringify({ metodo:req.method, ruta:req.route?.path || 'otra', estado:res.statusCode, ms:Math.round(performance.now()-inicio) }))); next() })
app.use(helmet())
app.use(cors({ origin: (origin, cb) => cb(null, !origin || origin === FRONTEND_URL), methods:['GET','POST','PATCH','DELETE','OPTIONS'], allowedHeaders:['Content-Type','Authorization'] }))
app.use(express.json({limit:'16kb'}))
app.get('/health', async (req,res) => { try { await pool.query('SELECT 1'); res.json({estado:'ok'}) } catch { res.status(503).json({estado:'no disponible'}) } })
app.use('/tareas', rateLimit({windowMs:60000,limit:120,standardHeaders:'draft-8',legacyHeaders:false}), (req,res,next) => {
  res.set('Cache-Control','no-store')
  const a = Buffer.from(req.get('Authorization') || ''), b = Buffer.from(`Bearer ${DEMO_TOKEN}`)
  if (a.length !== b.length || !timingSafeEqual(a,b)) return res.status(401).json({error:'Acceso no autorizado'})
  next()
})
const columnas = 'id, titulo, descripcion, completada'
function datos(req,res,parcial=false) { try { return validar(req.body,parcial) } catch(e) { res.status(400).json({error:e.message}); return null } }
app.get('/tareas', async(req,res) => res.json((await pool.query(`SELECT ${columnas} FROM public.tareas ORDER BY id`)).rows))
app.get('/tareas/:id', async(req,res) => { const {rows}=await pool.query(`SELECT ${columnas} FROM public.tareas WHERE id=$1`,[req.params.id]); return rows.length ? res.json(rows[0]) : res.status(404).json({error:'Tarea no encontrada'}) })
app.post('/tareas', async(req,res) => { const d=datos(req,res); if(!d)return; const {rows}=await pool.query(`INSERT INTO public.tareas (id,titulo,descripcion,completada) VALUES ($1,$2,$3,$4) RETURNING ${columnas}`,[randomUUID(),d.titulo,d.descripcion,d.completada]); res.status(201).json(rows[0]) })
app.patch('/tareas/:id', async(req,res) => { const d=datos(req,res,true); if(!d)return; const keys=Object.keys(d); const {rows}=await pool.query(`UPDATE public.tareas SET ${keys.map((k,i)=>`${k}=$${i+1}`).join(',')} WHERE id=$${keys.length+1} RETURNING ${columnas}`,[...Object.values(d),req.params.id]); return rows.length ? res.json(rows[0]) : res.status(404).json({error:'Tarea no encontrada'}) })
app.delete('/tareas/:id',async(req,res)=>{ const r=await pool.query('DELETE FROM public.tareas WHERE id=$1',[req.params.id]); return r.rowCount ? res.status(204).end() : res.status(404).json({error:'Tarea no encontrada'}) })
app.use((req,res)=>res.status(404).json({error:'Ruta no encontrada'}))
app.use((err,req,res,next)=>{ console.error(JSON.stringify({evento:'error',codigo:err.code || err.type || 'interno'})); res.status(err.status===400?400:err.status===413?413:500).json({error:'No se pudo procesar la solicitud'}) })
const server=app.listen(Number(PORT),'0.0.0.0',()=>console.log(JSON.stringify({evento:'inicio',puerto:Number(PORT),entorno:NODE_ENV||'development'})))
for(const sig of ['SIGTERM','SIGINT']) process.once(sig,()=>server.close(async()=>{await pool.end(); process.exit(0)}))
