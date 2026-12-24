<template>
  <div class="dialog-back" @mousedown.self="close">
    <div ref="box" class="dialog" :class="{ 'dialog-wide': wide }" role="dialog" aria-modal="true" :aria-labelledby="titleId">
      <header class="dialog-head">
        <div>
          <h2 :id="titleId">{{ title }}</h2>
          <p v-if="intro">{{ intro }}</p>
        </div>
        <button type="button" class="btn btn-close" aria-label="Close" @click="close">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </button>
      </header>
      <div class="dialog-body"><slot /></div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({ title: { type: String, required: true }, intro: { type: String, default: '' }, wide: Boolean, back: { type: String, default: '/' } })
const router = useRouter()
const box = ref(null)
const titleId = useId()
const before = document.activeElement

const close = () => router.push(props.back)
const stops = () => [...box.value.querySelectorAll('a[href], button:not(:disabled), input, select, textarea, [tabindex="0"]')].filter((el) => el.offsetParent)

function onKey(e) {
  if (e.key === 'Escape') {
    close()
  } else if (e.key === 'Tab') {
    const list = stops()
    const edge = e.shiftKey ? list[0] : list.at(-1)
    // Also catches focus that was lost, for example when a button is disabled.
    if (document.activeElement === edge || !box.value.contains(document.activeElement)) {
      e.preventDefault()
      ;(e.shiftKey ? list.at(-1) : list[0]).focus()
    }
  }
}
document.addEventListener('keydown', onKey)
onMounted(() => nextTick(() => (box.value.querySelector('input, textarea') ?? stops()[0])?.focus()))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  before?.focus?.()
})
</script>
