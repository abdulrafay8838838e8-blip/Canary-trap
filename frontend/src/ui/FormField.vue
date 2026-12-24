<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <input :id="id" v-model="model" v-bind="$attrs" :aria-describedby="hint ? `${id}-hint` : undefined" />
    <p v-if="hint" :id="`${id}-hint`" class="hint">{{ hint }}</p>
  </div>
</template>

<script setup>
import { useId } from 'vue'

defineOptions({ inheritAttrs: false })
defineProps({ label: { type: String, required: true }, hint: { type: String, default: '' } })
const model = defineModel({ type: String })
const id = useId()
</script>
