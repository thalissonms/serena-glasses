/**
 * Component: DynamicLucideIcon — renderizador estático de ícones Lucide permitidos para categorias.
 */
"use client";

import type { LucideProps } from "lucide-react";
import { getCategoryIcon } from "@features/products/utils/getCategoryIcon";

interface Props extends LucideProps {
  name: string;
}

export function DynamicLucideIcon({ name, ...props }: Props) {
  const Icon = getCategoryIcon(name);
  return <Icon {...props} />;
}
