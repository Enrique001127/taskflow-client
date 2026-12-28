import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import { STORAGE_KEY, useTasksStore } from './tasks';

const titles = (store, status) =>
  store.columns.find((column) => column.status === status).tasks.map((task) => task.title);

describe('tasks store', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('recorta el título y rechaza los vacíos', () => {
    const store = useTasksStore();
    expect(store.add({ title: '   ' })).toBeNull();
    expect(store.add({ title: '  Probar  ' }).title).toBe('Probar');
    store.update(store.tasks[0].id, { title: ' ' });
    expect(store.tasks[0].title).toBe('Probar');
  });

  it('ordena por prioridad y después por fecha, sin fecha al final', () => {
    const store = useTasksStore();
    store.add({ title: 'baja', priority: 'low', due: '2020-01-01' });
    store.add({ title: 'alta sin fecha', priority: 'high' });
    store.add({ title: 'alta con fecha', priority: 'high', due: '2030-01-01' });
    expect(titles(store, 'todo')).toEqual(['alta con fecha', 'alta sin fecha', 'baja']);
  });

  it('cambia una tarea de columna', () => {
    const store = useTasksStore();
    const { id } = store.add({ title: 'Mover' });
    store.update(id, { status: 'done' });
    expect(titles(store, 'todo')).toEqual([]);
    expect(titles(store, 'done')).toEqual(['Mover']);
    expect(store.doneCount).toBe(1);
  });

  it('busca sin distinguir acentos y combina la prioridad', () => {
    const store = useTasksStore();
    store.add({ title: 'Diseño web', priority: 'high' });
    store.add({ title: 'Diseño móvil', priority: 'low' });
    store.search = 'DISENO';
    expect(store.visibleCount).toBe(2);
    store.priority = 'low';
    expect(titles(store, 'todo')).toEqual(['Diseño móvil']);
  });

  it('borra y deshace', () => {
    const store = useTasksStore();
    const { id } = store.add({ title: 'Borrar' });
    store.remove(id);
    expect(store.tasks).toHaveLength(0);
    store.undoRemove();
    expect(store.tasks[0].id).toBe(id);
  });

  it('conserva las tareas al recargar y descarta datos dañados', async () => {
    useTasksStore().add({ title: 'Guardada' });
    await nextTick();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved, { id: 'x', status: 'otro' }, null]));
    setActivePinia(createPinia());
    expect(useTasksStore().tasks.map((task) => task.title)).toEqual(['Guardada']);

    localStorage.setItem(STORAGE_KEY, '{roto');
    setActivePinia(createPinia());
    expect(useTasksStore().tasks).toEqual([]);
  });
});
