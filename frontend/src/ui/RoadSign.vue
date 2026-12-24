<template>
  <div class="roadsign" :class="`roadsign-${kind}`">
    <component :is="as" class="roadsign-name">{{ name }}</component>
    <span v-if="local" class="roadsign-local" :lang="lang" :dir="lang === 'ur' ? 'rtl' : 'ltr'">{{ local }}</span>
    <span v-if="note" class="roadsign-note"><BirdIcon v-if="kind === 'protected' || kind === 'caught'" />{{ note }}</span>
  </div>
</template>

<script setup>
import BirdIcon from './BirdIcon.vue'

defineProps({
  as: { type: String, default: 'h2' },
  kind: { type: String, default: 'open' },
  name: { type: String, required: true },
  local: { type: String, default: '' },
  lang: { type: String, default: 'ur' },
  note: { type: String, default: '' },
})
</script>
