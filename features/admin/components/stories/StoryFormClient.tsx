/**
 * Component: StoryFormClient — seletor de tipo (produto/manual) e wrapper de edição de stories.
 */
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, ImageIcon, Package, PlaySquare } from "lucide-react";
import { EditStoryForm } from "@features/admin/components/stories/StoryEditForm";
import {
  CreateManualStoryForm,
  CreateProductStoryForm,
} from "@features/admin/components/stories/StoryKindForms";
import { storyPanelTitleCls } from "@features/admin/schemas/storyFormClient.schema";
import type { HomeStoryRow } from "@features/home/types/homeStory.types";

interface Props {
  story?: HomeStoryRow;
}

export default function StoryFormClient({ story }: Props) {
  const router = useRouter();
  const isEdit = Boolean(story);
  const [selectedKind, setSelectedKind] = useState<"product" | "manual">("manual");

  function handleSuccess() {
    router.push("/admin/stories");
    router.refresh();
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => router.back()} className="text-white/25 transition-colors hover:text-white">
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 className="font-shrikhand flex items-center gap-3 text-3xl tracking-wider text-white">
            <PlaySquare size={24} className="text-brand-pink" />
            {isEdit ? "Editar Story" : "Novo Story"}
          </h1>
          {story && (
            <p className="mt-1 font-mono text-[12px] tracking-widest text-white/25 uppercase">
              kind: {story.kind} — ID: {story.id.slice(0, 8)}…
            </p>
          )}
        </div>
      </div>

      {story ? (
        <EditStoryForm story={story} onSuccess={handleSuccess} />
      ) : (
        <>
          <div className="border-2 border-white/10 bg-[#0a0a0a] p-4">
            <div className={storyPanelTitleCls}>Tipo de story</div>
            <div className="mt-3 flex gap-6">
              {(["manual", "product"] as const).map((k) => (
                <label
                  key={k}
                  className={`flex items-center gap-2.5 cursor-pointer select-none px-3 py-2 border-2 transition-colors ${
                    selectedKind === k
                      ? "border-brand-pink/60 bg-brand-pink/5 text-white"
                      : "border-white/10 text-white/30 hover:border-white/20"
                  }`}
                >
                  <input
                    type="radio"
                    name="kind-selector"
                    value={k}
                    checked={selectedKind === k}
                    onChange={() => setSelectedKind(k)}
                    className="accent-[var(--brand-pink)]"
                  />
                  {k === "manual" ? <ImageIcon size={17} /> : <Package size={17} />}
                  <span className="font-mono text-base tracking-wider uppercase">
                    {k === "manual" ? "Manual (mídia)" : "Produto"}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {selectedKind === "product" ? (
            <CreateProductStoryForm onSuccess={handleSuccess} />
          ) : (
            <CreateManualStoryForm onSuccess={handleSuccess} />
          )}
        </>
      )}
    </div>
  );
}
