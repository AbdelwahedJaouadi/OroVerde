import React, { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { GalleryMediaItem } from '../data/sectionGalleries.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface SectionGalleryProps {
  items: GalleryMediaItem[];
  columns?: 1 | 2 | 3;
  variant?: 'grid' | 'fill';
  showCaption?: boolean;
}

export const SectionGallery: React.FC<SectionGalleryProps> = ({
  items,
  columns = 1,
  variant = 'grid',
  showCaption = true,
}) => {
  const { language } = useApp();
  const [activeItem, setActiveItem] = useState<GalleryMediaItem | null>(null);

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeItem]);

  const gridClass =
    columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-1';

  return (
    <>
      {variant === 'fill' && items.length === 1 ? (
        <figure className="h-full flex flex-col rounded-lg overflow-hidden border border-[#E6E1D6] bg-white">
          <button
            type="button"
            onClick={() => setActiveItem(items[0])}
            className="group relative flex-1 w-full overflow-hidden cursor-zoom-in text-start"
            aria-label={items[0].alt[language]}
          >
            <ResilientImage
              src={items[0].src}
              alt={items[0].alt[language]}
              title={items[0].caption[language]}
              className="w-full h-72 lg:h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-3 end-3 p-2 rounded-md bg-[#182018]/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <Maximize2 className="w-4 h-4" />
            </span>
          </button>
          {showCaption && (
            <figcaption className="px-4 py-2.5 text-xs text-[#5B6358] border-t border-[#EFECE4] bg-white">
              {items[0].caption[language]}
            </figcaption>
          )}
        </figure>
      ) : (
        <div className={`grid ${gridClass} gap-4`}>
          {items.map((item) => (
            <figure
              key={item.id}
              className="rounded-lg overflow-hidden border border-[#E6E1D6] bg-white flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveItem(item)}
                className="group relative aspect-[4/3] w-full overflow-hidden bg-[#F4F1EA] cursor-zoom-in text-start"
                aria-label={item.alt[language]}
              >
                <ResilientImage
                  src={item.src}
                  alt={item.alt[language]}
                  title={item.caption[language]}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-3 end-3 p-2 rounded-md bg-[#182018]/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </button>
              {showCaption && (
                <figcaption className="px-4 py-2.5 text-xs text-[#5B6358] border-t border-[#EFECE4]">
                  {item.caption[language]}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.alt[language]}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-lg overflow-hidden border border-[#E6E1D6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close"
              className="absolute top-3 end-3 z-10 p-2 rounded-md bg-[#182018]/80 text-white hover:bg-[#182018] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="bg-[#182018] max-h-[75vh] flex items-center justify-center overflow-hidden">
              <ResilientImage
                src={activeItem.src}
                alt={activeItem.alt[language]}
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
            <div className="px-5 py-3 text-sm text-[#475145] bg-[#FAF9F6] border-t border-[#E6E1D6]">
              {activeItem.caption[language]}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
