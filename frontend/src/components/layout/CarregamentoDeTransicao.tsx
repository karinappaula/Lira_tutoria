'use client';

import { flushSync } from 'react-dom';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Spinner } from '@/components/ui/Spinner/Spinner';
import {
  EVENTO_CANCELAR_TRANSICAO_PAGINA,
  EVENTO_CARREGAMENTO_PAGINA,
  EVENTO_INICIAR_TRANSICAO_PAGINA,
  EVENTO_ROTA_TRANSICAO_PAGINA,
  obterCarregamentosAtivos,
} from '@/lib/transicaoPagina';
import styles from './CarregamentoDeTransicao.module.scss';

export function CarregamentoDeTransicao() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const chaveRota = `${pathname}?${searchParams.toString()}`;
  const rotaAnterior = useRef(chaveRota);
  const transicaoIniciada = useRef(false);
  const rotaAlterada = useRef(false);
  const temporizadorOcultar = useRef<number | null>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    function definirCabecalhoVisivel(ativo: boolean) {
      document.documentElement.toggleAttribute('data-lira-transicao-ativa', ativo);
    }

    function limparTemporizador() {
      if (temporizadorOcultar.current === null) return;
      window.clearTimeout(temporizadorOcultar.current);
      temporizadorOcultar.current = null;
    }

    function tentarOcultar() {
      if (!rotaAlterada.current || obterCarregamentosAtivos().size > 0) return;
      limparTemporizador();
      temporizadorOcultar.current = window.setTimeout(() => {
        temporizadorOcultar.current = null;
        if (!rotaAlterada.current || obterCarregamentosAtivos().size > 0) return;
        rotaAlterada.current = false;
        transicaoIniciada.current = false;
        definirCabecalhoVisivel(false);
        setVisivel(false);
      }, 250);
    }

    function iniciar() {
      limparTemporizador();
      transicaoIniciada.current = true;
      rotaAlterada.current = false;
      definirCabecalhoVisivel(true);
      flushSync(() => setVisivel(true));
    }

    function cancelar() {
      limparTemporizador();
      transicaoIniciada.current = false;
      rotaAlterada.current = false;
      definirCabecalhoVisivel(false);
      setVisivel(false);
    }

    function aoMudarRota() {
      if (!transicaoIniciada.current) return;
      rotaAlterada.current = true;
      tentarOcultar();
    }

    function aoMudarCarregamento() {
      if (obterCarregamentosAtivos().size > 0) limparTemporizador();
      else tentarOcultar();
    }

    function aoClicarEmLink(evento: MouseEvent) {
      if (evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
      if (!(evento.target instanceof Element)) return;

      const link = evento.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;

      const destino = new URL(link.href, window.location.href);
      if (destino.origin !== window.location.origin) return;
      if (destino.pathname === window.location.pathname && destino.search === window.location.search) return;

      iniciar();
    }

    window.addEventListener(EVENTO_INICIAR_TRANSICAO_PAGINA, iniciar);
    window.addEventListener(EVENTO_CANCELAR_TRANSICAO_PAGINA, cancelar);
    window.addEventListener(EVENTO_ROTA_TRANSICAO_PAGINA, aoMudarRota);
    window.addEventListener(EVENTO_CARREGAMENTO_PAGINA, aoMudarCarregamento);
    document.addEventListener('click', aoClicarEmLink, true);

    return () => {
      limparTemporizador();
      definirCabecalhoVisivel(false);
      window.removeEventListener(EVENTO_INICIAR_TRANSICAO_PAGINA, iniciar);
      window.removeEventListener(EVENTO_CANCELAR_TRANSICAO_PAGINA, cancelar);
      window.removeEventListener(EVENTO_ROTA_TRANSICAO_PAGINA, aoMudarRota);
      window.removeEventListener(EVENTO_CARREGAMENTO_PAGINA, aoMudarCarregamento);
      document.removeEventListener('click', aoClicarEmLink, true);
    };
  }, []);

  useEffect(() => {
    if (rotaAnterior.current === chaveRota) return;
    rotaAnterior.current = chaveRota;
    window.dispatchEvent(new Event(EVENTO_ROTA_TRANSICAO_PAGINA));
  }, [chaveRota]);

  if (!visivel) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.indicador} role="status" aria-live="polite">
        <Spinner tamanho="lg" rotulo="Carregando a próxima tela" />
        <p className={styles.texto} aria-hidden="true">Carregando a próxima tela...</p>
      </div>
    </div>
  );
}
