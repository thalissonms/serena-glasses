/**
 * Component: SerenaCollageBackground — fundo editorial Y2K em camadas de recortes e polaroids locais.
 */
import Image from "next/image";
import {
  COLLAGE_CLIPPINGS,
  COLLAGE_LARGE_CLIPPINGS,
  COLLAGE_LOCAL_IMAGES,
  COLLAGE_PHOTOS,
  COLLAGE_STICKERS,
  COLLAGE_TEXTS,
  COLLAGE_TORN_PAPERS,
} from "@shared/components/layout/Backgrounds/serenaCollage.const";

interface SerenaCollageBackgroundProps {
  children: React.ReactNode;
  className?: string;
}

export function SerenaCollageBackground({ children, className = "" }: SerenaCollageBackgroundProps) {
  return (
    <div
      className={`relative overflow-hidden ${className} bg-linear-to-b from-brand-pink bg-[url('/backgrounds/bg-clipper-gradient.png')] dark:bg-[url('/backgrounds/bg-clipper-gradient-dark.png')] bg-no-repeat bg-cover bg-blend-multiply dark:bg-blend-screen bg-center to-white/90 dark:to-brand-pink-bg-dark/10`}
    >
      <div className="absolute inset-0 opacity-15" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              "repeating-linear-gradient(45deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px),repeating-linear-gradient(-45deg,transparent,transparent 3px,rgba(0,0,0,0.02) 3px,rgba(0,0,0,0.02) 6px)",
          }}
        />
        {COLLAGE_CLIPPINGS.map((c, i) => (
          <div
            key={`clipping-${i}`}
            className="absolute border border-gray-300 bg-gray-100 shadow-sm"
            style={{ top: `${c.top}%`, left: `${c.left}%`, width: `${c.width}px`, height: `${c.height}px`, transform: `rotate(${c.rotation}deg)`, zIndex: 1 }}
          >
            <div className="space-y-1 p-1">
              {c.lineWidths.map((w, j) => (
                <div key={j} className="bg-black" style={{ height: "1px", width: `${w}%`, opacity: 0.3 }} />
              ))}
            </div>
          </div>
        ))}
        {COLLAGE_LARGE_CLIPPINGS.map((c, i) => (
          <div
            key={`large-clipping-${i}`}
            className="absolute border border-gray-400 bg-white p-2 shadow-md"
            style={{ top: `${c.top}%`, left: `${c.left}%`, width: `${c.width}px`, height: `${c.height}px`, transform: `rotate(${c.rotation}deg)`, zIndex: 2 }}
          >
            <div className="space-y-1">
              <div className="h-2 w-full bg-black opacity-40" />
              <div className="h-1 w-3/4 bg-black opacity-25" />
              <div className="h-1 w-1/2 bg-black opacity-25" />
              <div className="mt-2 space-y-0.5">
                {c.lineWidths.map((w, j) => (
                  <div key={j} className="bg-black opacity-15" style={{ height: "0.5px", width: `${w}%` }} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {COLLAGE_LOCAL_IMAGES.map((image, index) => {
          const photo = COLLAGE_PHOTOS[index];
          if (!photo) return null;
          return (
            <div
              key={`photo-${index}`}
              className="group absolute"
              style={{ top: `${photo.top}%`, left: `${photo.left}%`, transform: `rotate(${photo.rotation}deg)`, zIndex: 10 + index, opacity: 0.2, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}
            >
              <div className="absolute -top-2 -left-1 h-4 w-12 border border-gray-300 bg-gray-200 opacity-70 shadow-sm" style={{ transform: "rotate(-15deg)" }} />
              <div className="absolute -right-1 -bottom-2 h-4 w-10 border border-gray-300 bg-gray-200 opacity-70 shadow-sm" style={{ transform: "rotate(25deg)" }} />
              <div className="relative h-24 w-24 border-2 border-white bg-white shadow-lg">
                <Image src={image} alt="" fill sizes="96px" className="h-full w-full object-cover" />
                <div className="absolute inset-0 shadow-xl" />
              </div>
              <div className="absolute top-1 right-1 h-6 w-6 border border-gray-300 bg-gray-200 opacity-60" style={{ transform: "rotate(45deg)" }} />
            </div>
          );
        })}
      </div>

      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {COLLAGE_TEXTS.map((item, i) => (
          <div key={`text-${i}`} className="absolute font-black tracking-wider text-black uppercase opacity-20" style={{ ...item.pos, transform: `rotate(${item.rotation})`, fontSize: `${item.fontSize}px`, zIndex: 5 }}>
            {item.text}
          </div>
        ))}
        {COLLAGE_TORN_PAPERS.map((p, i) => (
          <div key={`torn-${i}`} className="absolute bg-white opacity-40" style={{ top: `${p.top}%`, left: `${p.left}%`, width: `${p.width}px`, height: `${p.height}px`, transform: `rotate(${p.rotation}deg)`, clipPath: p.clipPath, zIndex: 3 }} />
        ))}
        {COLLAGE_STICKERS.map((s, i) => (
          <div key={`sticker-${i}`} className="absolute" style={{ top: `${s.top}%`, left: `${s.left}%`, transform: `rotate(${s.rotation}deg)`, zIndex: 8 }}>
            <div className="relative">
              <div className="h-8 w-8 rotate-45 transform border-2 border-white opacity-80 shadow-md" />
              <div className="absolute inset-0 h-8 w-8 -rotate-12 transform border border-white opacity-60" />
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-20">{children}</div>
    </div>
  );
}
