import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import App from '../App.vue'
import TaskForm from '../components/TaskForm.vue'
describe('TaskFlow', () => {
  it('muestra la marca y navegación', () => {
    const wrapper = mount(App, { global: { stubs: ['RouterLink', 'RouterView'] } })
    expect(wrapper.text()).toContain('TaskFlow')
    expect(wrapper.find('nav').exists()).toBe(true)
  })
  it('rechaza un título corto', async () => {
    const wrapper = mount(TaskForm)
    await wrapper.find('#titulo').setValue('a')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('crear-tarea')).toBeUndefined()
  })
  it('emite una tarea válida', async () => {
    const wrapper = mount(TaskForm)
    await wrapper.find('#titulo').setValue('Estudiar')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('crear-tarea')[0][0]).toEqual({titulo:'Estudiar',descripcion:'',completada:false})
  })
})
