import { useEffect, useState } from 'react';

export default function UserAvatar({ src, name = 'User', className = 'w-8 h-8 rounded-lg' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = (name || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (!src || failed) {
    return (
      <div
        aria-label={name}
        className={`${className} bg-[#0F3D2E] text-white font-bold flex items-center justify-center select-none shrink-0 text-xs`}
      >
        {initials || 'U'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover bg-stone-200 shrink-0`}
    />
  );
}
