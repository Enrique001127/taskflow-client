import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import { load, save } from '../storage';

export const STATUSES = ['todo', 'doing', 'done'];
export const PRIORITIES = ['high', 'medium', 'low'];
export const STORAGE_KEY = 'taskflow.tasks';

const isTask = (task) =>
  typeof task?.id === 'string' &&
  typeof task.title === 'string' &&
  STATUSES.includes(task.status) &&
  PRIORITIES.includes(task.priority);

// Sin acentos ni mayúsculas, para que "diseno" encuentre "Diseño".
const normalize = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const byPriorityThenDate = (a, b) =>
  PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) ||
  (a.due || '9999').localeCompare(b.due || '9999') ||
  a.createdAt - b.createdAt;

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const useTasksStore = defineStore('tasks', () => {
  const stored = load(STORAGE_KEY);
  const tasks = ref(Array.isArray(stored) ? stored.filter(isTask) : []);
  const search = ref('');
  const priority = ref('all');
  const lastRemoved = ref(null);
  const saveFailed = ref(false);

  const isFiltering = computed(() => search.value.trim() !== '' || priority.value !== 'all');

  const columns = computed(() => {
    const term = normalize(search.value.trim());
    const visible = tasks.value
      .filter((task) => priority.value === 'all' || task.priority === priority.value)
      .filter((task) => normalize(task.title).includes(term))
      .sort(byPriorityThenDate);
    return STATUSES.map((status) => ({
      status,
      tasks: visible.filter((task) => task.status === status),
    }));
  });

  const visibleCount = computed(() => columns.value.reduce((sum, column) => sum + column.tasks.length, 0));
  const doneCount = computed(() => tasks.value.filter((task) => task.status === 'done').length);

  function add({ title, priority: level = 'medium', due = '', status = 'todo' }) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return null;
    const task = { id: newId(), title: cleanTitle, priority: level, due, status, createdAt: Date.now() };
    tasks.value.push(task);
    return task;
  }

  function update(id, changes) {
    const task = tasks.value.find((item) => item.id === id);
    if (!task) return;
    const title = changes.title === undefined ? task.title : changes.title.trim();
    if (!title) return;
    Object.assign(task, changes, { title });
  }

  function remove(id) {
    const index = tasks.value.findIndex((task) => task.id === id);
    if (index === -1) return;
    [lastRemoved.value] = tasks.value.splice(index, 1);
  }

  function undoRemove() {
    if (!lastRemoved.value) return;
    tasks.value.push(lastRemoved.value);
    lastRemoved.value = null;
  }

  function clearFilters() {
    search.value = '';
    priority.value = 'all';
  }

  watch(tasks, (value) => { saveFailed.value = !save(STORAGE_KEY, value); }, { deep: true });

  return {
    tasks, search, priority, lastRemoved, saveFailed, isFiltering, columns, visibleCount, doneCount,
    add, update, remove, undoRemove, clearFilters,
  };
});
