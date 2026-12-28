<script setup>
import { computed, nextTick, ref } from 'vue';
import { formatDate, t, toDateString } from '../i18n';
import { STATUSES, useTasksStore } from '../stores/tasks';
import TaskForm from './TaskForm.vue';

const props = defineProps({ task: { type: Object, required: true } });
const store = useTasksStore();
const isEditing = ref(false);
const editButton = ref(null);

const isDone = computed(() => props.task.status === 'done');
const isOverdue = computed(() => !isDone.value && props.task.due && props.task.due < toDateString(new Date()));

const priorityClasses = {
  high: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
  medium: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  low: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
};

async function closeEditor() {
  isEditing.value = false;
  await nextTick();
  editButton.value?.focus();
}

function saveChanges(changes) {
  store.update(props.task.id, changes);
  closeEditor();
}

async function move(event) {
  const { id } = event.target;
  store.update(props.task.id, { status: event.target.value });
  // La tarjeta cambia de columna: se conserva el foco para quien usa teclado.
  await nextTick();
  document.getElementById(id)?.focus();
}
</script>

<template>
  <li class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
    <TaskForm v-if="isEditing" :task="task" @submit="saveChanges" @cancel="closeEditor" />
    <template v-else>
      <h3 class="font-semibold wrap-anywhere" :class="{ 'text-gray-600 line-through dark:text-gray-400': isDone }">{{ task.title }}</h3>
      <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span class="rounded-full px-2.5 py-0.5 font-medium" :class="priorityClasses[task.priority]">
          <span class="sr-only">{{ t('priority') }}: </span>{{ t(task.priority) }}
        </span>
        <span v-if="task.due" :class="isOverdue ? 'font-medium text-red-700 dark:text-red-300' : 'text-gray-600 dark:text-gray-300'">
          {{ t(isOverdue ? 'overdue' : 'dueOn', formatDate(task.due)) }}
        </span>
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-1">
        <select :id="`status-${task.id}`" class="field mr-auto w-auto! text-sm!" :value="task.status" :aria-label="`${t('status')}: ${task.title}`" @change="move">
          <option v-for="status in STATUSES" :key="status" :value="status">{{ t(status) }}</option>
        </select>
        <button ref="editButton" type="button" class="btn-quiet px-3!" :aria-label="`${t('edit')}: ${task.title}`" @click="isEditing = true">{{ t('edit') }}</button>
        <button type="button" class="btn-quiet px-3!" :aria-label="`${t('remove')}: ${task.title}`" @click="store.remove(task.id)">{{ t('remove') }}</button>
      </div>
    </template>
  </li>
</template>
