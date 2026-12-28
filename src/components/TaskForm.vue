<script setup>
import { onMounted, reactive, ref, useId } from 'vue';
import { t } from '../i18n';
import { PRIORITIES } from '../stores/tasks';

const props = defineProps({ task: { type: Object, default: null } });
const emit = defineEmits(['submit', 'cancel']);

const id = useId();
const titleInput = ref(null);
const showError = ref(false);
const empty = () => ({ title: '', priority: 'medium', due: '' });
const form = reactive(props.task
  ? { title: props.task.title, priority: props.task.priority, due: props.task.due }
  : empty());

onMounted(() => { if (props.task) titleInput.value.focus(); });

function submit() {
  showError.value = !form.title.trim();
  if (!showError.value) {
    emit('submit', { ...form });
    if (!props.task) Object.assign(form, empty());
  }
  titleInput.value.focus();
}
</script>

<template>
  <form novalidate @submit.prevent="submit" @keydown.esc="emit('cancel')">
    <div :class="task ? 'grid gap-3' : 'grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_9rem_12rem_auto] lg:items-start'">
      <div :class="{ 'sm:col-span-2 lg:col-span-1': !task }">
        <label :for="`${id}-title`" class="mb-1 block text-sm font-medium">{{ t('title') }}</label>
        <input
          :id="`${id}-title`" ref="titleInput" v-model="form.title" class="field" type="text" maxlength="120" autocomplete="off"
          :placeholder="t('titlePlaceholder')" :aria-invalid="showError" :aria-describedby="showError ? `${id}-error` : undefined"
          @input="showError = false"
        />
        <p v-if="showError" :id="`${id}-error`" class="mt-1 text-sm text-red-700 dark:text-red-300">{{ t('titleRequired') }}</p>
      </div>
      <div>
        <label :for="`${id}-priority`" class="mb-1 block text-sm font-medium">{{ t('priority') }}</label>
        <select :id="`${id}-priority`" v-model="form.priority" class="field">
          <option v-for="level in PRIORITIES" :key="level" :value="level">{{ t(level) }}</option>
        </select>
      </div>
      <div>
        <label :for="`${id}-due`" class="mb-1 block text-sm font-medium">{{ t('due') }}</label>
        <input :id="`${id}-due`" v-model="form.due" class="field" type="date" />
      </div>
      <div :class="task ? 'flex gap-2' : 'sm:col-span-2 lg:col-span-1 lg:pt-6'">
        <button type="submit" class="btn-primary" :class="{ 'w-full': !task }">{{ t(task ? 'save' : 'add') }}</button>
        <button v-if="task" type="button" class="btn-quiet" @click="emit('cancel')">{{ t('cancel') }}</button>
      </div>
    </div>
  </form>
</template>
