import React, { useState } from 'react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  title?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({ src, alt, className = '', title }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] to-[#E3DDD0] text-[#283D2B] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          className="mb-2 opacity-60"
        >
          <path d="M12 22c4.4 0 8-3.6 8-8 0-3.5-2.5-7-8-11-5.5 4-8 7.5-8 11 0 4.4 3.6 8 8 8Z" />
          <path d="M12 11v11" />
        </svg>
        <span className="text-xs font-medium text-[#5B6358] max-w-[18ch] line-clamp-2">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
