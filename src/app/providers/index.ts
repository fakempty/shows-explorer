import { createPinia } from "pinia";
import PrimeVue from "primevue/config";
import type { App } from "vue";
import { router } from "@/app/router";

export function registerProviders(app: App): void {
  app.use(createPinia());
  app.use(PrimeVue, { unstyled: true });
  app.use(router);
}
