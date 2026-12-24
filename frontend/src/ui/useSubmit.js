import { ref } from 'vue'

// Runs a form action once at a time and keeps its error message.
export function useSubmit(action) {
  const busy = ref(false)
  const error = ref('')
  async function submit() {
    if (busy.value) return
    busy.value = true
    error.value = ''
    try {
      await action()
    } catch (err) {
      error.value = err.message
    } finally {
      busy.value = false
    }
  }
  return { busy, error, submit }
}
