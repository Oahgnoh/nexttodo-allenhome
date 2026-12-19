// The four semantic tones the home-page cards share: overdue (berry), due today (tangerine),
// done (emerald) and waiting / plan (violet), each as a deep ink and a soft wash, light and
// dark. Written onto each card as inline `--ov-*` variables so the stylesheet names roles only.

export type ToneKey = "overdue" | "today" | "done" | "plan";

export interface ToneColor {
  deep: string;
  wash: string;
}

export type ToneSet = Record<ToneKey, ToneColor>;

export const TONE_KEYS: readonly ToneKey[] = ["overdue", "today", "done", "plan"];

export const TONES: Record<"light" | "dark", ToneSet> = {
  light: {
    overdue: { deep: "#be123c", wash: "#ffe4e9" },
    today: { deep: "#c2410c", wash: "#fff0e0" },
    done: { deep: "#047857", wash: "#d1fae5" },
    plan: { deep: "#6d28d9", wash: "#ede9fe" },
  },
  dark: {
    overdue: { deep: "#fda4af", wash: "#451a24" },
    today: { deep: "#fdba74", wash: "#432612" },
    done: { deep: "#6ee7b7", wash: "#064e3b" },
    plan: { deep: "#c4b5fd", wash: "#2c1b5c" },
  },
};

/** Writes the four tone inks and their washes onto `el` for the light or dark theme. */
export function applyTones(el: HTMLElement, dark: boolean): void {
  const tones = dark ? TONES.dark : TONES.light;
  for (const key of TONE_KEYS) {
    el.style.setProperty(`--ov-${key}`, tones[key].deep);
    el.style.setProperty(`--ov-${key}-wash`, tones[key].wash);
  }
}
