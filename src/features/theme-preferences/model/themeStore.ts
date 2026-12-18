import { defineStore } from "pinia";

export const useThemeStore = defineStore("theme", {
  state: () => ({ darkMode: true }),
  persist: {
    key: "shows-explorer:theme",
    field: "darkMode",
    restore: (value) => typeof value === "boolean" ? value : true,
  },
});
