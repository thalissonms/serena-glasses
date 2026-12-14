/**
 * Config: siteConfig — metadados globais, links sociais e configuração SEO da loja.
 *
 * Centraliza nome, descrição, OpenGraph, Twitter cards e URLs oficiais da marca.
 *
 * Usado em: src/app/layout.tsx, Footer.
 */
export const siteConfig = {
  siteName: "Serena Glasses ✦",
  siteDescription: "Serena Glasses - Boutique de Óculos Solar",
  siteKeywords: "óculos, moda, estilo, música, rosa, loja, design, boutique",
  author: "Thalisson M. Silva",
  locale: "pt-BR",
  socialLinks: {
    instagram: "https://www.instagram.com/serenaglasses",
    facebook: "https://www.facebook.com/serenaglasses",
    tiktok: "https://www.tiktok.com/@serenaglasses",
  },
  openGraph: {
    title: "Serena Glasses - Boutique de Óculos Solar",
    description: "Serena Glasses - Boutique de Óculos Solar",
    url: "https://www.serenaglasses.com",
    siteName: "Serena Glasses",
    images: [
      {
        url: "/logos/logo-pink.svg",
        alt: "Logo Serena Glasses",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@serenatt",
    creator: "@D3CO08",
    title: "Serena Glasses - Boutique de Óculos Solar",
    description: "Serena Glasses - Boutique de Óculos Solar",
    images: ["/logos/logo-pink.svg"],
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
  },
} as const;
