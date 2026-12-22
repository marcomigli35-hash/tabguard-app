/* TabGuard - logica dati condivisa.
   Tavoli e incidenti vivono su Supabase (tabelle "tables"/"incidents",
   una riga per locale grazie a restaurant_id = auth.uid()): così più
   telefoni dello stesso locale vedono la stessa sala in tempo reale. */

const RESTAURANT_KEY = 'tabguard_restaurant_v1';

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

async function loadTables() {
  const { data, error } = await sb.from('tables').select('*').order('created_at', { ascending: true });
  if (error) { console.error(error); return []; }
  return data.map(t => ({
    id: t.id,
    tavolo: t.tavolo,
    persone: t.persone,
    importo: Number(t.importo),
    apertura: t.apertura,
    cartaPreautorizzata: t.carta_preautorizzata,
    prenotato: t.prenotato,
    note: t.note || ''
  }));
}

/* Un tavolo reale: apertura è l'orario in cui è stato aperto il conto.
   I minuti aperti si calcolano da qui, non si inseriscono a mano. */
async function addTable(data) {
  const { error } = await sb.from('tables').insert({
    restaurant_id: window.currentUserId,
    tavolo: data.tavolo,
    persone: Number(data.persone) || 1,
    importo: Number(data.importo) || 0,
    carta_preautorizzata: !!data.cartaPreautorizzata,
    prenotato: !!data.prenotato,
    note: data.note || ''
  });
  if (error) alert('Non è stato possibile salvare il tavolo: ' + error.message);
}

async function removeTable(id) {
  const { error } = await sb.from('tables').delete().eq('id', id);
  if (error) alert('Non è stato possibile chiudere il tavolo: ' + error.message);
}

function minutesSince(iso) {
  if (!iso) return 0;
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}

async function loadIncidents() {
  const { data, error } = await sb.from('incidents').select('*').order('data', { ascending: false });
  if (error) { console.error(error); return []; }
  return data.map(i => ({
    id: i.id,
    tavolo: i.tavolo,
    importo: Number(i.importo),
    desc: i.descrizione,
    condiviso: i.condiviso,
    data: i.data
  }));
}

async function addIncident(incident) {
  const { error } = await sb.from('incidents').insert({
    restaurant_id: window.currentUserId,
    tavolo: incident.tavolo,
    importo: incident.importo,
    descrizione: incident.desc,
    condiviso: incident.condiviso
  });
  return { error };
}

/* Rete vera tra locali: legge la vista "rete_pubblica" (anonimizzata, vedi
   migrazione create_rete_pubblica_view), visibile a tutti i locali iscritti,
   non solo al proprio. Nessun riferimento a quale locale ha segnalato. */
async function loadReteNetwork() {
  const { data, error } = await sb
    .from('rete_pubblica')
    .select('*')
    .order('data', { ascending: false })
    .limit(50);
  if (error) { console.error(error); return []; }
  return data.map(i => ({
    id: i.id, tavolo: i.tavolo, importo: Number(i.importo),
    desc: i.descrizione, data: i.data, zona: i.zona || ''
  }));
}

function getRestaurant() {
  const raw = localStorage.getItem(RESTAURANT_KEY);
  if (raw) { try { return JSON.parse(raw); } catch (e) {} }
  return { nome: 'Il tuo locale', piano: 'Nessun piano attivo' };
}

function setRestaurant(data) {
  localStorage.setItem(RESTAURANT_KEY, JSON.stringify(data));
}

/* Calcolo del rischio: regole semplici, modificabili in seguito.
   - alto: conto aperto da molto, importo alto, nessuna carta pre-autorizzata, gruppo numeroso
   - da verificare: gruppo numeroso senza prenotazione, oppure conto aperto a lungo senza carta
   - ok: tutto il resto */
function riskLevel(t) {
  const minuti = minutesSince(t.apertura);
  if (!t.cartaPreautorizzata && minuti >= 90 && t.importo >= 100) return 'bad';
  if (!t.prenotato && t.persone >= 6) return 'warn';
  if (!t.cartaPreautorizzata && minuti >= 60 && t.importo >= 60) return 'warn';
  return 'ok';
}

function riskLabel(level) {
  return level === 'bad' ? 'RISCHIO ALTO' : level === 'warn' ? 'DA VERIFICARE' : 'OK';
}

function euro(n) {
  return '\u20ac' + Number(n).toFixed(2).replace('.00', '').replace('.', ',');
}

function navHtml(active) {
  function cls(name) { return name === active ? 'active' : ''; }
  return `
  <div class="nav">
    <a class="${cls('dashboard')}" href="index.html">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12l8-8 8 8M6 10v10h12V10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Dashboard
    </a>
    <a class="${cls('rete')}" href="rete.html">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="2.4" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="6" r="2.4" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="18" r="2.4" stroke="currentColor" stroke-width="2"/><path d="M8 7.5L11 16M16 7.5L13 16" stroke="currentColor" stroke-width="2"/></svg>
      Rete
    </a>
    <a class="${cls('abbonamento')}" href="abbonamento.html">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" stroke-width="2"/><path d="M4 9h16" stroke="currentColor" stroke-width="2"/></svg>
      Abbonamento
    </a>
  </div>`;
}
