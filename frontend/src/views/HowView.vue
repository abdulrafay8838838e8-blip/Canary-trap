<template>
  <DialogBox title="How it works" intro="Three ideas, about a minute." wide>
    <div class="how">
      <article>
        <svg viewBox="0 0 220 130" role="img" aria-label="A row of ordinary files being read by a red block, with nothing happening.">
          <rect width="220" height="130" rx="6" fill="#1B424B" /><g fill="#F1EEE6"><path d="M28 44h26l8 8v40H28zM74 44h26l8 8v40H74zM120 44h26l8 8v40h-34z" /></g>
          <g stroke="#9DAFB0" stroke-width="3"><path d="M34 62h20M34 70h20M34 78h13M80 62h20M80 70h20M80 78h13M126 62h20M126 70h20M126 78h13" /></g>
          <rect x="168" y="66" width="22" height="16" rx="2" fill="#C62828" /><rect x="194" y="69" width="13" height="10" rx="2" fill="#C62828" />
        </svg>
        <h3>1. Real secrets are silent</h3>
        <p>A computer can’t tell a thief from its owner. If someone gets in and copies your files, nothing looks unusual.</p>
      </article>
      <article>
        <svg viewBox="0 0 220 130" role="img" aria-label="The same files, with one yellow decoy folder among them.">
          <rect width="220" height="130" rx="6" fill="#1B424B" /><g fill="#F1EEE6"><path d="M28 44h26l8 8v40H28zM150 44h26l8 8v40h-34z" /></g>
          <path d="M80 50h18l6 7h30v36H80z" fill="#F8C81C" /><path d="M80 62h54v31H80z" fill="#FBDC6A" /><path d="M88 73h38M88 81h26" stroke="#7A5E05" stroke-width="3" />
          <g stroke="#9DAFB0" stroke-width="3"><path d="M34 62h20M34 70h20M156 62h20M156 70h20" /></g>
        </svg>
        <h3>2. A decoy waits among them</h3>
        <p>So we add a fake secret, called something tempting like “Admin passwords 2026”. This is a decoy, or canary file. Nobody who belongs there has a reason to open it.</p>
      </article>
      <article>
        <svg viewBox="0 0 220 130" role="img" aria-label="A brass cage over a red block while a canary sings.">
          <rect width="220" height="130" rx="6" fill="#1B424B" />
          <g fill="none" stroke="#C62828" stroke-width="3"><ellipse cx="84" cy="98" rx="42" ry="11" /><ellipse cx="84" cy="98" rx="64" ry="18" opacity=".6" /></g>
          <rect x="72" y="80" width="24" height="17" rx="2" fill="#C62828" />
          <g fill="none" stroke="#B08D4A" stroke-width="3"><path d="M54 98V60q0-26 30-26t30 26v38M69 98V56q0-20 15-22M99 98V56q0-20-15-22M84 98V34M54 70h60" /></g>
          <g transform="translate(146 40) scale(2.300)"><path d="M2 13c3 0 4-2 5-4 1.200-2.600 3.300-4.600 6.200-4.600 2.900 0 4.900 1.700 5.300 4.200L22 10l-3.400 1.200C18 14.800 15 17 11.300 17 7 17 4.500 15.500 2 13z" fill="#F8C81C" /><path d="M18.500 8.600L22 10l-3.400 1.200z" fill="#E8842A" /></g>
        </svg>
        <h3>3. One touch, one alert</h3>
        <p>The moment it is opened, the server records the visitor’s IP address and tells the admin. The visitor sees nothing unusual.</p>
      </article>
    </div>
    <p class="how-end">The name comes from coal mines. Miners carried a canary because the bird sensed bad air before they could. Port 9001 on the server is a decoy too: a fake admin console that logs anyone who connects.</p>
    <RouterLink class="btn btn-main" to="/">Try it on the map</RouterLink>
  </DialogBox>
</template>

<script setup>
import DialogBox from '../ui/DialogBox.vue'
</script>
