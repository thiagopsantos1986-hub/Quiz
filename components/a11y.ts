'use client';

import { useEffect, useRef } from 'react';

/** Move o foco para o elemento quando ele aparece na tela (e quando `key` muda). */
export function useAutoFocus<T extends HTMLElement>(key?: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus();
  }, [key]);
  return ref;
}

// A região aria-live fica fixa no layout: leitores de tela só anunciam mudanças em regiões já existentes.
export function useAnnounce(message: string) {
  useEffect(() => {
    const region = document.getElementById('announcer');
    if (region) region.textContent = message;
  }, [message]);
}
