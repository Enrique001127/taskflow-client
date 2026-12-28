import { ref, watchEffect } from 'vue';
import { load, save } from './storage';

const LANGUAGE_KEY = 'taskflow.language';

const messages = {
  es: {
    tagline: 'Organiza tus tareas por estado y prioridad.',
    progress: (done, total) => `${done} de ${total} hechas`,
    newTask: 'Nueva tarea', title: 'Título', titlePlaceholder: '¿Qué hay que hacer?', titleRequired: 'Escribe un título para la tarea.',
    priority: 'Prioridad', high: 'Alta', medium: 'Media', low: 'Baja',
    due: 'Fecha límite (opcional)', dueOn: (date) => `Vence el ${date}`, overdue: (date) => `Venció el ${date}`,
    status: 'Estado', todo: 'Pendiente', doing: 'En curso', done: 'Hecha',
    add: 'Añadir tarea', save: 'Guardar', cancel: 'Cancelar', edit: 'Editar', remove: 'Borrar',
    search: 'Buscar tareas', filterPriority: 'Filtrar por prioridad', all: 'Todas', clearFilters: 'Quitar filtros',
    emptyTitle: 'Todavía no hay tareas', emptyText: 'Añade la primera arriba o carga unas de ejemplo para probar el tablero.',
    loadSamples: 'Cargar ejemplos', noResults: 'Ninguna tarea coincide con los filtros.',
    emptyTodo: 'Nada pendiente.', emptyDoing: 'Nada en curso.', emptyDone: 'Nada terminado todavía.',
    removed: (title) => `Se borró «${title}».`, undo: 'Deshacer',
    saveFailed: 'Este navegador no permite guardar. Los cambios se perderán al cerrar la página.',
    otherLanguage: 'English',
    samples: ['Diseñar la pantalla de inicio', 'Corregir el formulario de contacto', 'Preparar la reunión con el cliente', 'Actualizar las dependencias', 'Crear el repositorio'],
  },
  en: {
    tagline: 'Organize your tasks by status and priority.',
    progress: (done, total) => `${done} of ${total} done`,
    newTask: 'New task', title: 'Title', titlePlaceholder: 'What needs doing?', titleRequired: 'Enter a title for the task.',
    priority: 'Priority', high: 'High', medium: 'Medium', low: 'Low',
    due: 'Due date (optional)', dueOn: (date) => `Due ${date}`, overdue: (date) => `Was due ${date}`,
    status: 'Status', todo: 'To do', doing: 'In progress', done: 'Done',
    add: 'Add task', save: 'Save', cancel: 'Cancel', edit: 'Edit', remove: 'Delete',
    search: 'Search tasks', filterPriority: 'Filter by priority', all: 'All', clearFilters: 'Clear filters',
    emptyTitle: 'No tasks yet', emptyText: 'Add your first one above, or load a few samples to try the board.',
    loadSamples: 'Load samples', noResults: 'No tasks match the filters.',
    emptyTodo: 'Nothing to do.', emptyDoing: 'Nothing in progress.', emptyDone: 'Nothing finished yet.',
    removed: (title) => `Deleted “${title}”.`, undo: 'Undo',
    saveFailed: 'This browser is not allowing saves. Changes will be lost when you close the page.',
    otherLanguage: 'Español',
    samples: ['Design the home screen', 'Fix the contact form', 'Prepare the client meeting', 'Update dependencies', 'Create the repository'],
  },
};

export const language = ref(load(LANGUAGE_KEY) === 'en' ? 'en' : 'es');

export const t = (key, ...args) => {
  const message = messages[language.value][key];
  return typeof message === 'function' ? message(...args) : message;
};

export function toggleLanguage() {
  language.value = language.value === 'es' ? 'en' : 'es';
  save(LANGUAGE_KEY, language.value);
}

// Las fechas son días locales (AAAA-MM-DD), sin zona horaria.
export const toDateString = (date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

export const formatDate = (value) =>
  new Date(`${value}T00:00`).toLocaleDateString(language.value, { day: 'numeric', month: 'short', year: 'numeric' });

watchEffect(() => { document.documentElement.lang = language.value; });
