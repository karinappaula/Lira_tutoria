export const EVENTO_INICIAR_TRANSICAO_PAGINA = 'lira:iniciar-transicao-pagina';
export const EVENTO_CANCELAR_TRANSICAO_PAGINA = 'lira:cancelar-transicao-pagina';
export const EVENTO_ROTA_TRANSICAO_PAGINA = 'lira:rota-transicao-pagina';
export const EVENTO_CARREGAMENTO_PAGINA = 'lira:carregamento-pagina';

const carregamentosAtivos = new Set<string>();

export function iniciarTransicaoPagina() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_INICIAR_TRANSICAO_PAGINA));
}

export function cancelarTransicaoPagina() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_CANCELAR_TRANSICAO_PAGINA));
}

export function informarCarregamentoPagina(id: string, carregando: boolean) {
  if (carregando) carregamentosAtivos.add(id);
  else carregamentosAtivos.delete(id);

  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_CARREGAMENTO_PAGINA));
}

export function obterCarregamentosAtivos() {
  return carregamentosAtivos;
}
