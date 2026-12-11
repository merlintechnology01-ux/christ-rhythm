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
    fetch('/api/admin/visibility', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.hidden && d.hidden[sectionKey]) {
          setIsHidden(true);
        }
      })
      .catch(() => {});
  }, [sectionKey]);

  if (isHidden) return null;
  return <>{children}</>;
}
