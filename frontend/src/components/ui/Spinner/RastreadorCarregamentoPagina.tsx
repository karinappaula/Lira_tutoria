'use client';

import { useEffect, useId } from 'react';
import { informarCarregamentoPagina } from '@/lib/transicaoPagina';

export function RastreadorCarregamentoPagina() {
  const id = useId();

  useEffect(() => {
    informarCarregamentoPagina(id, true);
    return () => informarCarregamentoPagina(id, false);
  }, [id]);

  return null;
}
