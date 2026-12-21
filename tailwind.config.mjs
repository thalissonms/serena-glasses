// Tailwind v4 ESM config
import forms from "@tailwindcss/forms";
import typography from "@tailwindcss/typography";

/** FASE 2: Config completo para Tailwind v4 */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./shared/**/*.{js,ts,jsx,tsx,mdx}",
    "./*.{js,ts,jsx,tsx,mdx}",
    "./styles/tailwind.css"
  ],
  plugins: [forms, typography]
};