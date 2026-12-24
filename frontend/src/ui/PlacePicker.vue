<template>
  <div ref="root" class="picker" @focusout="onFocusOut">
    <label :for="id" :class="hideLabel ? 'sr-only' : 'picker-label'">{{ label }}</label>
    <input
      :id="id" ref="field" v-model="query" type="text" role="combobox" autocomplete="off" spellcheck="false"
      :aria-expanded="open" :aria-controls="`${id}-list`" :aria-activedescendant="open && matches.length ? `${id}-${active}` : undefined"
      :placeholder="shown || placeholder" @focus="start" @click="start" @keydown="onKey" @input="active = 0; open = true"
    />
    <div v-show="open" :id="`${id}-list`" ref="list" class="picker-list" role="listbox" :aria-label="label">
      <p v-if="!matches.length" class="picker-none">No place matches “{{ query }}”. Try a city or a name.</p>
      <template v-for="(m, i) in matches" :key="m.key">
        <div v-if="m.heading" class="picker-country" role="presentation">{{ m.heading }}</div>
        <div v-if="m.group" class="picker-city" role="presentation">{{ m.group }}</div>
        <div
          :id="`${id}-${i}`" class="picker-option" role="option" :aria-selected="i === active"
          :class="{ active: i === active }" @mousedown.prevent="choose(m)" @mousemove="active = i"
        >
          <span>{{ m.name }}</span>
          <span class="tag" :class="m.isCity ? 'tag-plain' : m.isCanary ? 'tag-safe' : 'tag-open'">{{ m.isCity ? 'City' : m.isCanary ? 'Canary' : 'No canary' }}</span>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { CITIES, COUNTRIES, getStation } from '../data/network.js'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  hideLabel: Boolean,
  placeholder: { type: String, default: 'Search places' },
  modelValue: { type: String, default: '' },
  exclude: { type: String, default: '' },
  cities: Boolean,
})
const emit = defineEmits(['update:modelValue', 'pick'])

const root = ref(null)
const field = ref(null)
const list = ref(null)
const query = ref('')
const open = ref(false)
const active = ref(0)
const shown = computed(() => (props.modelValue ? getStation(props.modelValue).name : ''))

const all = Object.entries(COUNTRIES).flatMap(([key, country]) => CITIES.filter((c) => c.country === key).flatMap((city) => [
  { key: city.id, name: city.name, isCity: true, city: city.name, country: country.name, view: { level: 'city', cityId: city.id } },
  ...city.stations.map((s) => ({
    key: s.id, name: s.name, isCanary: s.isCanary, city: city.name, country: country.name, view: { level: 'room', stationId: s.id },
  })),
]))

const matches = computed(() => {
  const words = query.value.toLowerCase().split(/\s+/).filter(Boolean)
  const found = all.filter((p) => (props.cities || !p.isCity) && p.key !== props.exclude
    && words.every((w) => `${p.name} ${p.city} ${p.country}`.toLowerCase().includes(w)))
  return found.map((p, i) => ({
    ...p,
    heading: p.country !== found[i - 1]?.country ? p.country : '',
    group: p.city !== found[i - 1]?.city ? p.city : '',
  }))
})

function start() {
  if (open.value) return
  query.value = ''
  active.value = Math.max(0, matches.value.findIndex((m) => m.key === props.modelValue))
  open.value = true
  nextTick(reveal)
}
function close() {
  open.value = false
  query.value = ''
}
function onFocusOut(e) {
  if (!root.value.contains(e.relatedTarget)) close()
}
function choose(m) {
  emit('update:modelValue', m.key)
  emit('pick', m.view)
  close()
  field.value.blur()
}
function reveal() {
  list.value?.querySelector('.active')?.scrollIntoView({ block: 'nearest' })
}
function onKey(e) {
  const n = matches.value.length
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!open.value) start()
    else if (n) active.value = (active.value + (e.key === 'ArrowDown' ? 1 : n - 1)) % n
    nextTick(reveal)
  } else if (e.key === 'Enter' && open.value && n) {
    e.preventDefault()
    choose(matches.value[active.value])
  } else if (e.key === 'Escape' && open.value) {
    e.stopPropagation()
    close()
  }
}
defineExpose({ focus: () => field.value.focus() })
</script>
