import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validar } from './validation.js'
test('creación válida',()=>assert.deepEqual(validar({titulo:'  Estudiar  '}),{titulo:'Estudiar',descripcion:'',completada:false}))
test('rechaza título corto',()=>assert.throws(()=>validar({titulo:'a'})))
test('actualización parcial',()=>assert.deepEqual(validar({completada:true},true),{completada:true}))
test('rechaza tipo incorrecto',()=>assert.throws(()=>validar({completada:'true'},true)))
test('rechaza campos desconocidos',()=>assert.throws(()=>validar({id:'1'},true)))
test('rechaza actualización vacía',()=>assert.throws(()=>validar({},true)))
