// RTV BREK — service worker minimal : permet d'installer la TV comme une application.
// Aucune mise en cache : le programme et les vidéos passent toujours par le réseau.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
