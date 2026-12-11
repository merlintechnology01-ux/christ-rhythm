'use client';

import { useEffect, useState } from 'react';

export default function VisibilityGate({
  sectionKey,
  children,
}: {
  sectionKey: string;
  children: React.ReactNode;
}) {
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const check = () => {
      fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.hidden && typeof d.hidden[sectionKey] === 'boolean') {
            setIsHidden(Boolean(d.hidden[sectionKey]));
          }
        })
        .catch(() => {});
    };

    check();
    window.addEventListener('focus', check);
    return () => window.removeEventListener('focus', check);
  }, [sectionKey]);

  if (isHidden) return null;
  return <>{children}</>;
}
