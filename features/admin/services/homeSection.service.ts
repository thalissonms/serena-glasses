/**
 * Client API helpers para gerenciar seções dinâmicas da Home no painel admin.
 */
import type {
  HomeSection,
  HomeSectionCreateInput,
  HomeSectionUpdateInput,
} from "@features/admin/types/homeSection/homeSection.types";

export class HomeSectionApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const json = (await res.json()) as { error?: string };
    return json.error || fallback;
  } catch {
    return fallback;
  }
}

export async function getHomeSections(): Promise<HomeSection[]> {
  const res = await fetch("/api/admin/home-sections");
  if (!res.ok) throw new HomeSectionApiError(await parseErrorMessage(res, "Failed to fetch home sections"), res.status);
  return res.json();
}

export async function createHomeSection(data: HomeSectionCreateInput): Promise<HomeSection> {
  const res = await fetch("/api/admin/home-sections", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new HomeSectionApiError(await parseErrorMessage(res, "Failed to create home section"), res.status);
  return res.json();
}

export async function updateHomeSection(id: string, data: HomeSectionUpdateInput): Promise<HomeSection> {
  const res = await fetch(`/api/admin/home-sections/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new HomeSectionApiError(await parseErrorMessage(res, "Failed to update home section"), res.status);
  return res.json();
}

export async function deleteHomeSection(id: string): Promise<void> {
  const res = await fetch(`/api/admin/home-sections/${id}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) {
    throw new HomeSectionApiError(await parseErrorMessage(res, "Failed to delete home section"), res.status);
  }
}

export async function reorderHomeSections(items: { id: string; display_order: number }[]): Promise<void> {
  const res = await fetch("/api/admin/home-sections/reorder", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(items),
  });
  if (!res.ok) throw new HomeSectionApiError(await parseErrorMessage(res, "Failed to reorder home sections"), res.status);
}
