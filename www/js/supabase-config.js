/* TabGuard - configurazione Supabase (account reali per locale) */

const SUPABASE_URL = 'https://ccoyjhalmedlbusparob.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjb3lqaGFsbWVkbGJ1c3Bhcm9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NTk3NjcsImV4cCI6MjExMzQzNTc2N30.C2npDGRFoimYTbgEGqYsm1wCaURFXoB8BaO4YSmQ6a0';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* Da chiamare in cima a ogni pagina che richiede un locale loggato.
   Se non c'è sessione, manda al login e ferma il caricamento della pagina. */
async function requireAuth() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  window.currentUserId = session.user.id;
  return session;
}

async function signOutAndRedirect() {
  await sb.auth.signOut();
  localStorage.removeItem('tabguard_restaurant_v1');
  window.location.href = 'login.html';
}

/* Legge il profilo del locale dal database (fonte di verità) e aggiorna
   anche la copia locale usata per il disegno rapido della pagina. */
async function fetchRestaurantProfile(userId) {
  const { data, error } = await sb.from('restaurants').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  setRestaurant({ nome: data.nome, piano: data.piano });
  return data;
}
