/**
 * Page: /admin/stories/[id] — edição de story da página inicial.
 */
import { notFound } from "next/navigation";
import StoryFormClient from "@features/admin/components/stories/StoryFormClient";
import { getHomeStoryById } from "@features/admin/services/homeStoriesList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function StoryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("/admin/login");
  const { id } = await params;
  const story = await getHomeStoryById(id);
  if (!story) notFound();

  return (
    <div className="p-8">
      <StoryFormClient story={story} />
    </div>
  );
}
