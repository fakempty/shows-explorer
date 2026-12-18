import { defineStore } from "pinia";
import { ref } from "vue";

export const useThemeStore = defineStore("theme", () => {
  const darkMode = ref(true);

  return { darkMode };
}, {
  persist: {
    key: "shows-explorer:theme",
    field: "darkMode",
    restore: (value) => typeof value === "boolean" ? value : true,
  },
});
