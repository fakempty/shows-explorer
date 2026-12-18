import { createPinia } from "pinia";
import PrimeVue from "primevue/config";
import type { App } from "vue";
import { router } from "@/app/router";
import { persistState } from "./persistState";

export function registerProviders(app: App): void {
  app.use(createPinia().use(persistState));
  app.use(PrimeVue, { unstyled: true });
  app.use(router);
}
