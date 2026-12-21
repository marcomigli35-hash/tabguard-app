/* TabGuard - notifiche push (Firebase Cloud Messaging).
   Si attiva solo dentro l'app Android installata (non nel browser): chiede il
   permesso, si registra presso Firebase e salva il token ottenuto nella
   tabella device_tokens, cosi' il controllo periodico lato server (edge
   function "check-risky-tables") sa su quali telefoni mandare l'avviso
   quando un tavolo del locale diventa a rischio. */
async function setupPushNotifications() {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
  const { PushNotifications } = window.Capacitor.Plugins || {};
  if (!PushNotifications) return;

  try {
    const perm = await PushNotifications.requestPermissions();
    if (perm.receive !== 'granted') return;

    await PushNotifications.register();

    PushNotifications.addListener('registration', async (token) => {
      const { error } = await sb
        .from('device_tokens')
        .upsert({ restaurant_id: window.currentUserId, fcm_token: token.value }, { onConflict: 'fcm_token' });
      if (error) console.error('Errore salvataggio token notifiche:', error);
    });

    PushNotifications.addListener('registrationError', (err) => {
      console.error('Errore registrazione notifiche push:', err);
    });
  } catch (e) {
    console.error('Notifiche push non disponibili:', e);
  }
}
