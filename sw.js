// Mode hors ligne. La page vient du réseau quand il répond (les mises à jour arrivent), sinon du cache.
const CACHE = 'nutri-v14';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', 'ex/lib.json',
  'ex/Arnold_Dumbbell_Press.jpg','ex/Barbell_Hip_Thrust.jpg','ex/Barbell_Squat.jpg','ex/Bent_Over_Barbell_Row.jpg','ex/Butterfly.jpg','ex/Cable_Crunch.jpg','ex/Calf_Press.jpg','ex/Dumbbell_Bench_Press.jpg','ex/EZ-Bar_Curl.jpg','ex/EZ-Bar_Skullcrusher.jpg','ex/Hack_Squat.jpg','ex/Hyperextensions_Back_Extensions.jpg','ex/Incline_Dumbbell_Press.jpg','ex/Leg_Press.jpg','ex/Leverage_Shoulder_Press.jpg','ex/Machine_Bench_Press.jpg','ex/Plank.jpg','ex/Romanian_Deadlift.jpg','ex/Seated_Cable_Rows.jpg','ex/Seated_Calf_Raise.jpg','ex/Seated_Dumbbell_Curl.jpg','ex/Seated_Leg_Curl.jpg','ex/Seated_Side_Lateral_Raise.jpg','ex/Single-Leg_Leg_Extension.jpg','ex/Standing_Barbell_Calf_Raise.jpg','ex/Standing_Military_Press.jpg','ex/Stiff-Legged_Barbell_Deadlift.jpg','ex/Triceps_Pushdown.jpg','ex/Wide-Grip_Lat_Pulldown.jpg'];
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nutri-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));

const keep = (req, res) => {
  if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-cache', signal: AbortSignal.timeout(6000) })
      .then(res => keep(req, res))
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('index.html'))));
  } else if (CDN.includes(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => keep(req, res))));
  }
  // Supabase et Open Food Facts : jamais mis en cache.
});
