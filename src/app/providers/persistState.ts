import type { PiniaPluginContext, StateTree } from "pinia";

declare module "pinia" {
  interface DefineStoreOptionsBase<S extends StateTree, Store> {
    persist?: {
      key: string;
      field: keyof S & keyof Store & string;
      restore: (value: unknown) => unknown;
    };
  }

  interface PiniaCustomProperties {
    $storageFailed?: boolean;
  }
}

export function persistState({ store, options }: PiniaPluginContext): void {
  if (!options.persist) return;
  const { key, field, restore } = options.persist;

  try {
    const raw = globalThis.localStorage.getItem(key);
    if (raw !== null) store.$state[field] = restore(JSON.parse(raw));
  } catch {
    store.$storageFailed = true;
  }

  store.$subscribe((_, state) => {
    try {
      globalThis.localStorage.setItem(key, JSON.stringify(state[field]));
      store.$storageFailed = false;
    } catch {
      store.$storageFailed = true;
    }
  }, { detached: true, flush: "sync" });
}
