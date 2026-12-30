import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { useFolders } from "@/hooks/queries/useFolders";
import { useLinksViewStore } from "@/store/useLinksViewStore";

const FolderList = () => {
  const { data: folders = [] } = useFolders();
  const folderId = useLinksViewStore((s) => s.folderId);
  const setFolderId = useLinksViewStore((s) => s.setFolderId);
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string | number, HTMLButtonElement | null>>({});
  const [fade, setFade] = useState({ left: false, right: false });
  const allFolders = [{ id: null, name: "전체" }, ...folders];

  useEffect(() => {
    const key = folderId ?? "all";
    const el = tabRefs.current[key];

    if (el) {
      el.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [folderId]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const updateFade = () => {
      const left = el.scrollLeft > 1;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };

    updateFade();
    document.fonts?.ready.then(updateFade);
    el.addEventListener("scroll", updateFade, { passive: true });
    const observer = new ResizeObserver(updateFade);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", updateFade);
      observer.disconnect();
    };
  }, [folders.length]);

  return (
    <div className={clsx("w-full overflow-hidden folder-scroll", fade.left && "fade-left", fade.right && "fade-right")}>
      <div ref={listRef} role="tablist" className="flex flex-nowrap overflow-x-auto gap-2">
        {allFolders.map((folder) => {
          const key = folder.id ?? "all";
          const isSelected = folderId === folder.id;

          return (
            <button
              key={key}
              ref={(el) => {
                tabRefs.current[key] = el;
              }}
              role="tab"
              aria-selected={isSelected}
              onClick={() => setFolderId(folder.id)}
              className={clsx(
                "border border-purple01 rounded-md md:rounded-lg px-3 py-2 text-xs md:text-sm font-light transition duration-200 whitespace-nowrap",
                isSelected && "bg-purple01 text-black02 font-semibold",
              )}
            >
              {folder.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FolderList;
