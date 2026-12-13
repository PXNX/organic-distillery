// Bump this when the caching strategy changes; stale caches are removed on activate.
const CACHE = 'organic-distillery-v2';

type WorkerEvent = Event & { waitUntil(promise: Promise<unknown>): void };
type FetchWorkerEvent = WorkerEvent & {
	request: Request;
	respondWith(response: Promise<Response>): void;
};

interface ServiceWorkerScope {
	addEventListener(type: 'install' | 'activate', listener: (event: WorkerEvent) => void): void;
	addEventListener(type: 'fetch', listener: (event: FetchWorkerEvent) => void): void;
	skipWaiting(): Promise<void>;
	clients: { claim(): Promise<void> };
}

// The webworker lib would conflict with the DOM lib used by the site, so only
// the small surface this worker needs is typed here.
const worker = self as unknown as ServiceWorkerScope;

worker.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((cache) => cache.addAll(['/', '/favicon.svg', '/icons/icon-192.png']))
			.then(() => worker.skipWaiting())
	);
});

worker.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
			)
			.then(() => worker.clients.claim())
	);
});

worker.addEventListener('fetch', (event) => {
	if (event.request.mode !== 'navigate') return;
	event.respondWith(fetch(event.request).catch(() => caches.match('/') as Promise<Response>));
});
