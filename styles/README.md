# Styles — Design Systems & Tokens

Tailwind CSS v4 (configuração CSS-first). A fonte de verdade de tokens é `styles/tailwind.css`.

> Specs visuais detalhadas em [.interface-design/storefront-system.md](../.interface-design/storefront-system.md) (Vitrine) e [.interface-design/system.md](../.interface-design/system.md) (Admin). Mapa do projeto em [AGENT/ARCHITECTURE.md](../AGENT/ARCHITECTURE.md).

## Arquivos

| Arquivo | Propósito |
|---|---|
| `tailwind.css` | Token-set `@theme` (cores OKLCH, tipografia, animações, scrollbar admin, utilities custom) |

## Dois Design Systems

1. **Storefront Público — Y2K Maximalist Pop:** bordas grossas (`border-2 border-black`), sombras offset sólidas sem blur (`shadow-[4px_4px_0_#000]`), layers rotacionados (`rotate-[1-2deg]`), tema claro/escuro via `@variant dark (&:is(.dark *))`.
2. **Painel `/admin` — Y2K Chrome / Cyber Terminal:** dark fixo (`#050505`, `#0f0f0f`, `#1a1a1a`), geometria estritamente reta (`rounded-none`), bordas finas neon (`border-brand-pink/30`), acentos `--color-accent-cyan` (`#00f0ff`) e `--color-accent-gold` (`#ffd700`), utilidades `.animate-scanline`, `.animate-holo`, `.scrollbar-admin`.

## Paleta principal (`styles/tailwind.css`)

| Token | Formato | Uso |
|---|---|---|
| `brand-pink`, `brand-pink-light` | OKLCH | Acento primário, links, badges, superfícies de destaque |
| `brand-blue`, `brand-yellow`, `brand-purple` | OKLCH | Acentos secundários e badges |
| `brand-black`, `brand-white` | OKLCH | Texto e contrastes fixos |
| `brand-light-surface-0..2` | OKLCH | Camadas de superfície no Light Mode |
| `brand-dark-surface-0..2` | OKLCH | Camadas de superfície no Dark Mode |
| `brand-success`, `brand-warning`, `brand-danger`, `brand-info` | OKLCH | Estados semânticos |

## Tipografia

| Classe | Família | Uso principal |
|---|---|---|
| `font-jocham` | Jocham (local) | Display principal brutalista |
| `font-yellowtail` | Yellowtail | Display script (preços, destaques) |
| `font-shrikhand` | Shrikhand | Display retro/bubble |
| `font-routhers` / `font-aisha` | Routhers / Aisha (local) | Acentos decorativos/script |
| `font-poppins` | Poppins | UI, botões, headings de admin |
| `font-inter` | Inter | Body e descrições |
| `font-mono` / `font-jersey` | JetBrains Mono / Jersey 10 | Labels técnicos de admin / pixel accents |

## Tailwind v4 — atenção

| Use | NÃO use |
|---|---|
| `bg-linear-to-t` | `bg-gradient-to-t` |
| `aspect-9/16` | `aspect-[9/16]` |

## Regras

- Nunca usar `style={}` para algo que Tailwind faz (apenas valores dinâmicos calculados).
- Preferir composição de classes Tailwind a CSS modules e usar `clsx` para merge condicional.
