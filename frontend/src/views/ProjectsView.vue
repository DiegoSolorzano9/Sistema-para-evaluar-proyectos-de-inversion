<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowUpRight, Copy, FolderPlus, Layers, Plus, Sparkles, Trash2, TrendingUp, Trophy } from 'lucide-vue-next';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import Sparkline from '@/components/ui/Sparkline.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import ConfirmDialog from '@/components/feedback/ConfirmDialog.vue';
import LoadingState from '@/components/feedback/LoadingState.vue';
import { useProjectsStore } from '@/stores/projects';
import { useToastStore } from '@/stores/toast';
import { useWorkspaceStore } from '@/stores/workspace';
import { integer, moneyCompact, percent, relativeTime } from '@/utils/format';

const store = useProjectsStore();
const toast = useToastStore();
const ws = useWorkspaceStore();
const router = useRouter();
const toDelete = ref(null);

onMounted(() => {
  ws.close();
  store.fetchAll();
});

const viables = computed(() => store.items.filter((p) => p.indicadores.viable).length);
const best = computed(() => [...store.items].sort((a, b) => (b.indicadores.tirPuro ?? -9) - (a.indicadores.tirPuro ?? -9))[0]);

const fmtMoney = (p) => (v) => moneyCompact(v, p.simbolo);

const toneOf = (p) => (p.indicadores.viable ? 'positive' : 'negative');

async function duplicate(p) {
  const copy = await store.duplicate(p.id);
  toast.success(`Se creó «${copy.inputs.proyecto.nombre}»`);
}

async function confirmDelete() {
  const p = toDelete.value;
  toDelete.value = null;
  await store.remove(p.id);
  toast.success(`«${p.nombre}» se eliminó`);
}

const tones = { petrol: 'var(--brand)', coral: 'var(--accent)', saffron: 'var(--saffron)' };
</script>

<template>
  <div class="stack">
    <section class="hero">
      <div class="hero-content">
        <span class="kicker"><Sparkles :size="14" /> Evaluación económica de proyectos</span>
        <h1 class="display">Convierta cualquier idea en<br /><em>números que deciden.</em></h1>
        <p>Cargue ingresos, costos e inversión; obtenga al instante VPN, TIR, recuperación, apalancamiento, caja mensual y sensibilidad.</p>
        <div class="hero-actions">
          <RouterLink to="/nuevo" class="btn btn-accent big"><Plus :size="17" /> Crear proyecto</RouterLink>
          <RouterLink to="/formulas" class="btn ghost-light big">Ver fórmulas</RouterLink>
        </div>
      </div>
      <div class="hero-stats">
        <div class="stat" style="--i: 0">
          <Layers :size="18" />
          <strong class="display"><AnimatedNumber :value="store.items.length" :format="(v) => integer(v)" /></strong>
          <span>proyectos</span>
        </div>
        <div class="stat" style="--i: 1">
          <Trophy :size="18" />
          <strong class="display"><AnimatedNumber :value="viables" :format="(v) => integer(v)" /></strong>
          <span>viables</span>
        </div>
        <div v-if="best" class="stat" style="--i: 2">
          <TrendingUp :size="18" />
          <strong class="display"><AnimatedNumber :value="best.indicadores.tirPuro" :format="(v) => percent(v, 1)" /></strong>
          <span>mejor TIR</span>
        </div>
      </div>
    </section>

    <div class="section-head">
      <h2 class="display">Mis proyectos</h2>
      <span class="subtle">Se guardan automáticamente en el servidor</span>
    </div>

    <LoadingState v-if="store.loading && !store.items.length" :error="store.error" @retry="store.fetchAll()" />

    <div v-else class="cards">
      <RouterLink v-reveal="0" to="/nuevo" class="card new">
        <span class="plus"><FolderPlus :size="26" /></span>
        <strong>Nuevo proyecto</strong>
        <span class="subtle">Desde plantilla o en blanco, con un asistente paso a paso</span>
      </RouterLink>

      <article
        v-for="(p, i) in store.items"
        :key="p.id"
        v-reveal="i + 1"
        :class="['card', 'project', toneOf(p)]"
        @click="router.push(`/p/${p.id}`)"
      >
        <div class="band" />
        <header>
          <div>
            <h3>{{ p.nombre }}</h3>
            <span class="subtle">{{ p.sector || 'Sin sector' }} · {{ p.horizonte }} años</span>
          </div>
          <StatusBadge :tone="p.indicadores.viable ? 'positive' : 'negative'" dot>{{ p.indicadores.viable ? 'Viable' : 'No viable' }}</StatusBadge>
        </header>
        <p class="desc">{{ p.descripcion || 'Sin descripción' }}</p>
        <div class="metrics">
          <div>
            <span class="m-label">VPN</span>
            <strong :class="['num', p.indicadores.vpnPuro >= 0 ? 'pos' : 'neg']"><AnimatedNumber :value="p.indicadores.vpnPuro" :format="fmtMoney(p)" /></strong>
          </div>
          <div>
            <span class="m-label">TIR</span>
            <strong class="num">{{ percent(p.indicadores.tirPuro, 1) }}</strong>
          </div>
          <div>
            <span class="m-label">Inversión</span>
            <strong class="num">{{ fmtMoney(p)(p.indicadores.inversionTotal) }}</strong>
          </div>
        </div>
        <div class="spark-row">
          <Sparkline :values="p.indicadores.acumulado" :color="p.indicadores.viable ? 'var(--positive)' : 'var(--accent)'" :width="200" :height="44" />
          <span class="subtle tiny">Flujo acumulado</span>
        </div>
        <footer @click.stop>
          <span class="subtle tiny">Editado {{ relativeTime(p.actualizadoEn) }}</span>
          <div class="acts">
            <button class="btn btn-ghost btn-icon btn-sm" title="Duplicar" @click="duplicate(p)"><Copy :size="15" /></button>
            <button class="btn btn-ghost btn-icon btn-sm danger" title="Eliminar" @click="toDelete = p"><Trash2 :size="15" /></button>
            <RouterLink :to="`/p/${p.id}`" class="btn btn-sm btn-primary">Abrir <ArrowUpRight :size="14" /></RouterLink>
          </div>
        </footer>
      </article>
    </div>

    <div class="section-head">
      <h2 class="display">Plantillas</h2>
      <span class="subtle">Puntos de partida listos para adaptar</span>
    </div>
    <div class="templates">
      <RouterLink
        v-for="(t, i) in store.templates"
        :key="t.id"
        v-reveal="i"
        :to="{ path: '/nuevo', query: { plantilla: t.id } }"
        class="tpl lift"
        :style="{ '--tone': tones[t.tono] }"
      >
        <span class="tpl-icon">{{ t.nombre[0] }}</span>
        <div>
          <strong>{{ t.nombre }}</strong>
          <p class="subtle">{{ t.descripcion }}</p>
          <span class="tpl-meta">{{ t.sector }} · {{ t.horizonte }} años</span>
        </div>
        <ArrowUpRight :size="16" class="tpl-arrow" />
      </RouterLink>
    </div>

    <ConfirmDialog
      :open="!!toDelete"
      title="¿Eliminar este proyecto?"
      :message="toDelete ? `Se borrará «${toDelete.nombre}» y todos sus datos. No se puede deshacer.` : ''"
      confirm-label="Eliminar"
      danger
      @cancel="toDelete = null"
      @confirm="confirmDelete"
    />
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-xl);
  padding: 44px 44px 40px;
  color: var(--hero-text);
  background: var(--hero-bg);
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 32px;
  align-items: center;
  box-shadow: var(--shadow-lg);
  animation: rise 0.6s var(--ease-out) both;
}

.hero-content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.hero h1 {
  font-size: 44px;
  line-height: 1.05;
}

.hero em {
  font-style: italic;
  color: var(--hero-accent);
}

.hero p {
  max-width: 560px;
  color: var(--hero-muted);
  font-size: 15px;
}

.hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
  flex-wrap: wrap;
}

.big {
  height: 44px;
  padding: 0 20px;
  font-size: 14px;
  border-radius: 12px;
}

.ghost-light {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.25);
  color: var(--hero-text);
}

.ghost-light:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.35);
}

.hero-stats {
  position: relative;
  display: grid;
  gap: 12px;
}

.stat {
  display: grid;
  grid-template-columns: 36px auto 1fr;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  animation: rise 0.6s var(--ease-out) both;
  animation-delay: calc(0.2s + var(--i) * 0.1s);
}

.stat svg {
  color: var(--hero-accent);
}

.stat strong {
  font-size: 30px;
  line-height: 1;
}

.stat span {
  color: var(--hero-muted);
  font-weight: 600;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
}

.section-head h2 {
  font-size: 24px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.card {
  position: relative;
  border-radius: var(--radius-lg);
  background: var(--surface);
  border: 1px solid var(--border);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--text);
  overflow: hidden;
  transition: transform 0.3s var(--ease-out), box-shadow 0.3s var(--ease-out), border-color 0.2s;
}

.card.project {
  cursor: pointer;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.band {
  position: absolute;
  inset: 0 0 auto 0;
  height: 4px;
  background: var(--brand);
}

.negative .band {
  background: var(--negative);
}

.new {
  align-items: center;
  justify-content: center;
  text-align: center;
  border: 2px dashed var(--border-strong);
  background: transparent;
  min-height: 280px;
}

.new:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.plus {
  width: 60px;
  height: 60px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: var(--accent);
  color: var(--on-accent);
  box-shadow: 0 12px 28px -12px var(--accent);
  transition: transform 0.4s var(--ease-spring);
}

.new:hover .plus {
  transform: rotate(90deg) scale(1.08);
}

.card header {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: flex-start;
}

.card h3 {
  font-size: 17px;
  font-weight: 750;
}

.desc {
  color: var(--text-2);
  font-size: 13px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 39px;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 12px;
  border-radius: 12px;
  background: var(--surface-2);
}

.m-label {
  display: block;
  font-size: 10.5px;
  font-weight: 750;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.metrics strong {
  font-size: 15px;
}

.spark-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}

.tiny {
  font-size: 11.5px;
}

.card footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.acts {
  display: flex;
  gap: 4px;
  align-items: center;
}

.danger:hover {
  color: var(--negative);
  background: var(--negative-soft);
}

.templates {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}

.tpl {
  position: relative;
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
}

.tpl:hover {
  border-color: var(--tone);
}

.tpl-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 20px;
  color: #fff;
  background: var(--tone);
  flex-shrink: 0;
}

.tpl strong {
  font-size: 14.5px;
}

.tpl p {
  font-size: 12.5px;
  margin: 2px 0 6px;
}

.tpl-meta {
  font-size: 11.5px;
  font-weight: 650;
  color: var(--text-2);
}

.tpl-arrow {
  position: absolute;
  right: 14px;
  top: 14px;
  color: var(--text-3);
  transition: transform 0.25s var(--ease-out), color 0.2s;
}

.tpl:hover .tpl-arrow {
  transform: translate(2px, -2px);
  color: var(--tone);
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 28px 22px;
  }

  .hero h1 {
    font-size: 32px;
  }
}
</style>
