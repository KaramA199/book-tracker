export interface FontOption {
  value: string;
  label: string;
  /** Mirrors the [data-font] overrides in index.css — used to preview each option in the picker. */
  previewFamily: string;
}

export const FONT_OPTIONS: FontOption[] = [
  { value: "geist", label: "Geist", previewFamily: "'Geist Variable', sans-serif" },
  { value: "inter", label: "Inter", previewFamily: "'Inter Variable', sans-serif" },
  { value: "lora", label: "Lora", previewFamily: "'Lora Variable', serif" },
  { value: "merriweather", label: "Merriweather", previewFamily: "'Merriweather', serif" },
  { value: "space-grotesk", label: "Space Grotesk", previewFamily: "'Space Grotesk Variable', sans-serif" },
  { value: "jetbrains-mono", label: "JetBrains Mono", previewFamily: "'JetBrains Mono Variable', monospace" },
];

export const DEFAULT_FONT = "geist";
