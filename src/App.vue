<script setup>
import { nextTick, ref, watch } from 'vue';
import { language, t, toDateString, toggleLanguage } from './i18n';
import { PRIORITIES, useTasksStore } from './stores/tasks';
import TaskCard from './components/TaskCard.vue';
import TaskForm from './components/TaskForm.vue';

const UNDO_MS = 8000;
const store = useTasksStore();
const undoButton = ref(null);
const main = ref(null);
const emptyMessage = { todo: 'emptyTodo', doing: 'emptyDoing', done: 'emptyDone' };
let undoTimer;

watch(() => store.lastRemoved, async (task) => {
  clearTimeout(undoTimer);
  if (!task) return;
  await nextTick();
  undoButton.value?.focus();
  scheduleDismiss();
});

// El aviso no desaparece mientras el botón tiene el foco o el cursor encima.
function scheduleDismiss() {
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    if (undoButton.value?.matches(':hover, :focus-visible')) scheduleDismiss();
    else store.lastRemoved = null;
  }, UNDO_MS);
}

function undo() {
  store.undoRemove();
  main.value.focus();
}

function loadSamples() {
  const inDays = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return toDateString(date);
  };
  const [design, form, meeting, dependencies, repository] = t('samples');
  store.add({ title: design, priority: 'high', status: 'doing', due: inDays(2) });
  store.add({ title: form, priority: 'high', due: inDays(-1) });
  store.add({ title: meeting, priority: 'medium', due: inDays(5) });
  store.add({ title: dependencies, priority: 'low' });
  store.add({ title: repository, priority: 'medium', status: 'done' });
  main.value.focus();
}
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-10 sm:pb-28">
    <header class="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold sm:text-3xl">TaskFlow</h1>
        <p class="mt-1 text-gray-600 dark:text-gray-300">{{ t('tagline') }}</p>
      </div>
      <button type="button" class="btn-quiet shrink-0" :lang="language === 'es' ? 'en' : 'es'" @click="toggleLanguage">{{ t('otherLanguage') }}</button>
    </header>

    <p v-if="store.saveFailed" role="alert" class="mb-6 rounded-lg bg-amber-100 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">{{ t('saveFailed') }}</p>

    <section :aria-label="t('newTask')" class="mb-8 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
      <TaskForm @submit="store.add" />
    </section>

    <main ref="main" tabindex="-1" class="outline-none">
      <div v-if="!store.tasks.length" class="rounded-xl border border-dashed border-gray-400 px-4 py-14 text-center dark:border-gray-600">
        <h2 class="text-lg font-semibold">{{ t('emptyTitle') }}</h2>
        <p class="mx-auto mt-1 mb-5 max-w-md text-gray-600 dark:text-gray-300">{{ t('emptyText') }}</p>
        <button type="button" class="btn-primary" @click="loadSamples">{{ t('loadSamples') }}</button>
      </div>

      <template v-else>
        <div class="mb-6 flex flex-wrap items-center gap-3">
          <input v-model="store.search" type="search" class="field sm:w-64!" :placeholder="t('search')" :aria-label="t('search')" />
          <div role="group" :aria-label="t('filterPriority')" class="flex rounded-lg bg-gray-200 p-1 dark:bg-gray-800">
            <button
              v-for="level in ['all', ...PRIORITIES]" :key="level" type="button" :aria-pressed="store.priority === level"
              class="min-h-9 rounded-md px-3 text-sm font-medium"
              :class="store.priority === level ? 'bg-white shadow-sm dark:bg-gray-600' : 'text-gray-700 dark:text-gray-300'"
              @click="store.priority = level"
            >{{ t(level) }}</button>
          </div>
          <p class="text-sm text-gray-600 tabular-nums sm:ml-auto dark:text-gray-300">{{ t('progress', store.doneCount, store.tasks.length) }}</p>
        </div>

        <div v-if="store.isFiltering && !store.visibleCount" class="py-14 text-center">
          <p class="mb-3">{{ t('noResults') }}</p>
          <button type="button" class="btn-quiet" @click="store.clearFilters">{{ t('clearFilters') }}</button>
        </div>
        <div v-else class="grid items-start gap-6 lg:grid-cols-3">
          <section v-for="column in store.columns" :key="column.status" :aria-labelledby="`column-${column.status}`">
            <h2 :id="`column-${column.status}`" class="mb-3 flex items-baseline gap-2 font-semibold">
              {{ t(column.status) }}
              <span class="text-sm font-normal text-gray-600 tabular-nums dark:text-gray-300">{{ column.tasks.length }}</span>
            </h2>
            <ul v-if="column.tasks.length" class="grid gap-3">
              <TaskCard v-for="task in column.tasks" :key="task.id" :task="task" />
            </ul>
            <p v-else class="text-sm text-gray-600 dark:text-gray-300">{{ t(emptyMessage[column.status]) }}</p>
          </section>
        </div>
      </template>
    </main>

    <div role="status" class="pointer-events-none fixed inset-x-4 bottom-4 flex justify-center">
      <div v-if="store.lastRemoved" class="pointer-events-auto flex max-w-full items-center gap-2 rounded-lg bg-gray-900 py-1 pr-1 pl-4 text-sm text-white shadow-lg dark:bg-gray-100 dark:text-gray-900">
        <span class="truncate">{{ t('removed', store.lastRemoved.title) }}</span>
        <button ref="undoButton" type="button" class="btn shrink-0 text-blue-300 dark:text-blue-700" @click="undo">{{ t('undo') }}</button>
      </div>
    </div>
  </div>
</template>
