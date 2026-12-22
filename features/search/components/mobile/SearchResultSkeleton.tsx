/**
 * Component: SearchResultSkeleton — placeholder animado Y2K para resultados de busca mobile.
 *
 * Espelha as dimensões e moldura de ListItemMobile durante requisições de busca.
 *
 * Usado em: SearchMobileResults.
 */
export function SearchResultSkeleton() {
  return (
    <div className="mx-2 my-2 flex animate-pulse items-center gap-3 rounded-md border-2 border-brand-black/30 bg-brand-light-surface-2 p-3 shadow-[2px_2px_0px] shadow-brand-purple/25 dark:border-brand-pink/30 dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/25">
      <div className="h-16 w-16 shrink-0 rounded-sm border-2 border-brand-black/15 bg-brand-pink/15 dark:border-brand-pink/20" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-3/4 rounded-sm bg-brand-pink/15" />
        <div className="h-3 w-1/3 rounded-sm bg-brand-pink/10" />
        <div className="h-4 w-1/4 rounded-sm bg-brand-pink/20" />
      </div>
    </div>
  );
}
