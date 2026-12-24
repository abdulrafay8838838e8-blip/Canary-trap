<template>
  <form class="setup" @submit.prevent="$emit('start')">
    <PlacePicker id="from" v-model="store.sourceId" label="Attack from" :exclude="store.targetId" />
    <button type="button" class="swap" aria-label="Swap start and target" @click="swap">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3v13M3 13l3 3 3-3M14 17V4M11 7l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </button>
    <PlacePicker id="to" v-model="store.targetId" label="Target" :exclude="store.sourceId" />
    <button type="submit" class="btn btn-main">Attack</button>
  </form>
</template>

<script setup>
import { store } from '../store.js'
import PlacePicker from './PlacePicker.vue'

defineEmits(['start'])

function swap() {
  Object.assign(store, { sourceId: store.targetId, targetId: store.sourceId })
}
</script>
