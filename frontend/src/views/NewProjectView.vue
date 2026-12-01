<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, ArrowRight, Check, LayoutTemplate, Rocket } from 'lucide-vue-next';
import PageHeader from '@/components/ui/PageHeader.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import Sparkline from '@/components/ui/Sparkline.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { dataSteps } from '@/components/editor/steps';
import { modelApi, templateApi } from '@/services/api';
import { useProjectsStore } from '@/stores/projects';
import { useToastStore } from '@/stores/toast';
import { money, percent, setCurrency, years } from '@/utils/format';
import { checkProject } from '@/utils/project';

const route = useRoute();
const router = useRouter();
const projects = useProjectsStore();
const toast = useToastStore();

const steps = [{ id: 'plantilla', title: 'Plantilla', desc: 'Elija un punto de partida', icon: LayoutTemplate }, ...dataSteps];
const step = ref(0);
const direction = ref('slide');
const templateId = ref(null);
const draft = ref(null);
const preview = ref(null);
const creating = ref(false);

const tones = { petrol: 'var(--brand)', coral: 'var(--accent)', saffron: 'var(--saffron)' };

async function choose(id) {
  templateId.value = id;
  const t = await templateApi.get(id);
  draft.value = t.inputs;
  go(1);
}

onMounted(async () => {
  if (!projects.templates.length) await projects.fetchAll();
  if (route.query.plantilla) choose(String(route.query.plantilla));
});

function go(i) {
  if (i > 0 && !draft.value) return;
  direction.value = i >= step.value ? 'slide' : 'slide-back';
  step.value = Math.max(0, Math.min(steps.length - 1, i));
}

/** Vista previa en vivo de los indicadores mientras se completan los datos. */
let timer;
let controller;
watch(
  draft,
  (d) => {
    if (!d) return;
    setCurrency(d.proyecto.simbolo);
    clearTimeout(timer);
    timer = setTimeout(async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        preview.value = (await modelApi.calculate(d, { signal: controller.signal })).resultados;
      } catch (err) {
        if (err.name !== 'AbortError') preview.value = null;
      }
    }, 300);
  },
  { deep: true },
);

const issues = computed(() => (draft.value ? checkProject(draft.value) : []));
const progress = computed(() => (step.value / (steps.length - 1)) * 100);
const current = computed(() => steps[step.value]);
const isLast = computed(() => step.value === steps.length - 1);

async function create() {
  if (issues.value.length) {
    toast.error(issues.value[0]);
    return;
  }
  creating.value = true;
  try {
    const p = await projects.create({ plantilla: templateId.value, inputs: draft.value });
    toast.success(`«${p.inputs.proyecto.nombre}» está listo`);
    router.push(`/p/${p.id}`);
  } catch (err) {
    toast.error(err.message);
  } finally {
    creating.value = false;
  }
}
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Asistente" title="Nuevo proyecto" description="Complete cada paso; los indicadores se calculan en vivo a la derecha. Puede volver a editar todo después." />

    <nav class="stepper">
      <div class="track"><div class="fill" :style="{ width: `${progress}%` }" /></div>
      <button
        v-for="(s, i) in steps"
        :key="s.id"
        type="button"
        :class="['st', { done: i < step, now: i === step, locked: i > 0 && !draft }]"
        @click="go(i)"
      >
        <span class="bubble">
          <Check v-if="i < step" :size="14" :stroke-width="3" />
          <component :is="s.icon" v-else :size="15" />
        </span>
        <span class="st-label">{{ s.title }}</span>
      </button>
    </nav>

    <div class="layout">
      <section class="panel">
        <header class="panel-head">
          <span class="step-n">Paso {{ step + 1 }} de {{ steps.length }}</span>
          <h2 class="display">{{ current.title }}</h2>
          <p class="subtle">{{ current.desc }}</p>
        </header>

        <Transition :name="direction" mode="out-in">
          <div v-if="step === 0" key="tpl" class="tpls">
            <button
              v-for="t in projects.templates"
              :key="t.id"
              type="button"
              :class="['tpl', { on: templateId === t.id }]"
              :style="{ '--tone': tones[t.tono] }"
              @click="choose(t.id)"
            >
              <span class="tpl-icon display">{{ t.nombre[0] }}</span>
              <strong>{{ t.nombre }}</strong>
              <span class="subtle">{{ t.descripcion }}</span>
              <span class="meta">{{ t.sector }} · {{ t.horizonte }} años</span>
            </button>
          </div>
          <component :is="current.component" v-else-if="draft" :key="current.id" :inputs="draft" :compact="true" />
        </Transition>

        <footer class="panel-foot">
          <button class="btn" :disabled="step === 0" @click="go(step - 1)"><ArrowLeft :size="15" /> Anterior</button>
          <button v-if="!isLast" class="btn btn-primary" :disabled="!draft" @click="go(step + 1)">Siguiente <ArrowRight :size="15" /></button>
          <button v-else class="btn btn-accent" :disabled="creating" @click="create"><Rocket :size="15" /> Crear proyecto</button>
        </footer>
      </section>

      <aside class="preview">
        <span class="section-title">Vista previa en vivo</span>
        <template v-if="preview && draft">
          <h3 class="pv-name">{{ draft.proyecto.nombre || 'Sin nombre' }}</h3>
          <StatusBadge :tone="preview.resumen.dictamen.viable ? 'positive' : 'negative'" dot pulse>
            {{ preview.resumen.dictamen.viable ? 'Viable' : 'Aún no viable' }}
          </StatusBadge>
          <div class="pv-big">
            <span>VPN</span>
            <strong :class="['display', preview.escenarioPuro.vpn >= 0 ? 'pos' : 'neg']">
              <AnimatedNumber :value="preview.escenarioPuro.vpn" :format="(v) => money(v, { decimals: 0 })" />
            </strong>
          </div>
          <Sparkline :values="preview.escenarioPuro.acumulado" :color="preview.escenarioPuro.vpn >= 0 ? 'var(--positive)' : 'var(--accent)'" :width="260" :height="60" />
          <dl class="pv-list">
            <div><dt>TIR</dt><dd><AnimatedNumber :value="preview.escenarioPuro.tir" :format="(v) => percent(v, 1)" /></dd></div>
            <div><dt>Recuperación</dt><dd>{{ years(preview.escenarioPuro.prc) }}</dd></div>
            <div><dt>Inversión</dt><dd><AnimatedNumber :value="preview.ingenieria.inversion.total" :format="(v) => money(v, { decimals: 0 })" /></dd></div>
            <div><dt>Ingresos Año 1</dt><dd><AnimatedNumber :value="preview.ingenieria.ingresos.anual[0]" :format="(v) => money(v, { decimals: 0 })" /></dd></div>
          </dl>
          <TransitionGroup name="list" tag="ul" class="issues">
            <li v-for="msg in issues" :key="msg">{{ msg }}</li>
          </TransitionGroup>
        </template>
        <p v-else class="subtle">Elija una plantilla para ver los indicadores calculándose mientras escribe.</p>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.stepper {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 4px;
  padding: 0 4px;
  overflow-x: auto;
}

.track {
  position: absolute;
  left: 28px;
  right: 28px;
  top: 17px;
  height: 3px;
  border-radius: 3px;
  background: var(--border);
}

.fill {
  height: 100%;
  border-radius: 3px;
  background: var(--brand);
  transition: width 0.5s var(--ease-out);
}

.st {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  cursor: pointer;
  min-width: 76px;
  color: var(--text-3);
  font-weight: 650;
  font-size: 12px;
}

.st.locked {
  cursor: not-allowed;
  opacity: 0.6;
}

.bubble {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--surface);
  border: 2px solid var(--border);
  transition: all 0.35s var(--ease-spring);
}

.st.done .bubble {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
}

.st.now .bubble {
  border-color: var(--accent);
  color: var(--accent-strong);
  transform: scale(1.15);
  box-shadow: 0 0 0 5px var(--accent-soft);
}

.st.now {
  color: var(--text);
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 18px;
  align-items: start;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.step-n {
  font-size: 11.5px;
  font-weight: 750;
  color: var(--accent-strong);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.panel-head h2 {
  font-size: 26px;
  margin: 4px 0 2px;
}

.panel-foot {
  display: flex;
  justify-content: space-between;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.tpls {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
}

.tpl {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  background: var(--surface-2);
  cursor: pointer;
  transition: all 0.3s var(--ease-out);
}

.tpl:hover {
  transform: translateY(-3px);
  border-color: var(--tone);
  box-shadow: var(--shadow);
}

.tpl.on {
  border-color: var(--tone);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--tone) 18%, transparent);
}

.tpl-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 22px;
  background: var(--tone);
  margin-bottom: 4px;
}

.tpl .meta {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-2);
  margin-top: 4px;
}

.preview {
  position: sticky;
  top: calc(var(--header-h) + 20px);
  border-radius: var(--radius-xl);
  padding: 22px;
  background: var(--surface);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--shadow);
}

.pv-name {
  font-size: 18px;
}

.pv-big span {
  display: block;
  font-size: 11px;
  font-weight: 750;
  color: var(--text-3);
  letter-spacing: 0.1em;
}

.pv-big strong {
  font-size: 32px;
  line-height: 1.1;
}

.pv-list {
  margin: 0;
  display: grid;
  gap: 8px;
}

.pv-list div {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--border);
}

.pv-list dt {
  color: var(--text-2);
}

.pv-list dd {
  margin: 0;
  font-weight: 700;
}

.issues {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.issues li {
  font-size: 12.5px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--saffron-soft);
  color: var(--warning);
  font-weight: 600;
}

@media (max-width: 1100px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .preview {
    position: static;
  }
}

@media (max-width: 640px) {
  .panel {
    padding: 18px;
  }

  .st-label {
    display: none;
  }

  .st {
    min-width: 44px;
  }
}
</style>
