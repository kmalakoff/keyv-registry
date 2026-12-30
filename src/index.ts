import type Keyv from 'keyv';
import type { CreateStoreCallback, CreateStoreOptions } from './types.ts';
import worker from './worker.ts';

export { KEYV5_NAMESPACE } from './constants.ts';
export { clearAdapterCache } from './load-adapter.ts';
export { default as migrateKeyv5Keys } from './migrate-keyv5.ts';
export { getRegistry, registerAdapter } from './registry.ts';
export type { KeyvSharedFileOptions } from './shared-file-store.ts';
export { default as KeyvSharedFile } from './shared-file-store.ts';
export type { AdapterConfig, CreateStoreCallback, CreateStoreOptions } from './types.ts';

/**
 * Create a Keyv store from a URI string
 *
 * Supports dual-boot API (callback or Promise):
 *
 * @example
 * // Promise API
 * const store = await createStore('redis://localhost:6379');
 * const file = await createStore('file://~/.cache/app/data.json');
 * const memory = await createStore('memory://');
 *
 * @example
 * // Callback API
 * createStore('redis://localhost:6379', (err, store) => {
 *   if (err) throw err;
 *   // use store
 * });
 *
 * @example
 * // With options
 * const store = await createStore('redis://localhost:6379', {
 *   namespace: 'myapp',
 *   ttl: 60000
 * });
 *
 * @example
 * // Pre-instantiated adapter passthrough
 * import KeyvRedis from '@keyv/redis';
 * const redis = new KeyvRedis('redis://localhost:6379');
 * const store = await createStore('redis://ignored', { store: redis });
 */
export default function createStore<T>(uri: string, callback: CreateStoreCallback<T>): void;
export default function createStore<T>(uri: string, options: CreateStoreOptions, callback: CreateStoreCallback<T>): void;
export default function createStore<T>(uri: string, options?: CreateStoreOptions): Promise<Keyv<T>>;
export default function createStore<T>(uri: string, options?: CreateStoreOptions | CreateStoreCallback<T>, callback?: CreateStoreCallback<T>): void | Promise<Keyv<T>> {
  callback = typeof options === 'function' ? options : callback;
  options = typeof options === 'function' ? {} : ((options || {}) as CreateStoreOptions);

  if (typeof callback === 'function') return worker(uri, options, callback);
  return new Promise((resolve, reject) => worker(uri, options, (err, store) => (err ? reject(err) : resolve(store as Keyv<T>))));
}
