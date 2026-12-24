<template>
  <DialogBox title="New record" intro="The contents are encrypted before they are stored." back="/vault">
    <form @submit.prevent="submit">
      <p v-if="error" class="notice notice-bad" role="alert">{{ error }}</p>
      <fieldset class="choice">
        <legend>What kind of record is it?</legend>
        <label :class="{ on: !isDecoy }"><input v-model="isDecoy" type="radio" :value="false" /><span><strong>Real secret</strong>Something people need. Opening it is normal.</span></label>
        <label :class="{ on: isDecoy }"><input v-model="isDecoy" type="radio" :value="true" /><span><strong><BirdIcon /> Decoy</strong>A fake secret. Anyone who opens it raises a silent alert.</span></label>
      </fieldset>
      <FormField v-model="title" label="Title" :hint="isDecoy ? 'Make it tempting. Users can’t tell it is a decoy.' : ''" :placeholder="isDecoy ? 'Admin passwords 2026' : 'Printer room door code'" maxlength="180" required />
      <div class="field">
        <label for="record-class">Label</label>
        <select id="record-class" v-model="label">
          <option value="CONFIDENTIAL">Confidential</option>
          <option value="RESTRICTED">Restricted</option>
          <option value="INTERNAL">Internal</option>
        </select>
      </div>
      <div class="field">
        <label for="record-content">Contents</label>
        <textarea id="record-content" v-model="content" rows="4" :placeholder="isDecoy ? 'Fake details only. Never put a real secret in a decoy.' : ''" required></textarea>
      </div>
      <div class="form-end">
        <button type="submit" class="btn btn-main" :disabled="busy">{{ busy ? 'Saving…' : isDecoy ? 'Save decoy' : 'Save secret' }}</button>
        <RouterLink class="link" to="/vault">Cancel</RouterLink>
      </div>
    </form>
  </DialogBox>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch } from '../api/client.js'
import BirdIcon from '../ui/BirdIcon.vue'
import DialogBox from '../ui/DialogBox.vue'
import FormField from '../ui/FormField.vue'
import { useSubmit } from '../ui/useSubmit.js'

const router = useRouter()
const title = ref('')
const label = ref('CONFIDENTIAL')
const content = ref('')
const isDecoy = ref(false)

const { busy, error, submit } = useSubmit(async () => {
  await apiFetch('/api/v1/vault/items', {
    method: 'POST',
    body: JSON.stringify({ title: `[${label.value}] ${title.value.trim()}`, content: content.value.trim(), is_decoy: isDecoy.value }),
  })
  router.push('/vault')
})
</script>
