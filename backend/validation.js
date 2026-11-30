export function validar(body, parcial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw Error('Datos inválidos')
  const campos = ['titulo', 'descripcion', 'completada']
  if (Object.keys(body).some(k => !campos.includes(k))) throw Error('Campo desconocido')
  const datos = parcial ? {} : { descripcion: '', completada: false }
  if (!parcial || Object.hasOwn(body, 'titulo')) {
    if (typeof body.titulo !== 'string' || body.titulo.trim().length < 3 || body.titulo.trim().length > 100) throw Error('Título: entre 3 y 100 caracteres')
    datos.titulo = body.titulo.trim()
  }
  if (Object.hasOwn(body, 'descripcion')) {
    if (typeof body.descripcion !== 'string' || body.descripcion.length > 500) throw Error('Descripción inválida')
    datos.descripcion = body.descripcion.trim()
  }
  if (Object.hasOwn(body, 'completada')) {
    if (typeof body.completada !== 'boolean') throw Error('Estado inválido')
    datos.completada = body.completada
  }
  if (!Object.keys(datos).length) throw Error('No hay cambios')
  return datos
}
