'use client';

import { useEffect, useRef } from 'react';

// Stamps how long the form was on screen before it was sent, so the server can turn away bots that send instantly.
// It is measured in the browser, so a difference between the visitor's clock and the server's doesn't matter.
export function useFillTimer() {
  const shownAt = useRef<number | null>(null);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);
  return (formData: FormData) => {
    if (shownAt.current !== null) formData.set('form_elapsed_ms', String(Date.now() - shownAt.current));
  };
}
