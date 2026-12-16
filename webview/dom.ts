// Pequenos auxiliares para mexer na página (HTML em media/index.html).

export const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Clona um <template> da página. */
export function cloneTemplate(id: string): DocumentFragment {
  return ($(id) as HTMLTemplateElement).content.cloneNode(true) as DocumentFragment;
}

/** Acha o elemento marcado com data-field="..." dentro de um modelo clonado. */
export function field<T extends HTMLElement = HTMLElement>(root: ParentNode, name: string): T {
  return root.querySelector<T>(`[data-field="${name}"]`)!;
}

/** Placar no estilo arcade: 12 vira "00012". */
export const formatScore = (n: number) => String(Number(n) || 0).padStart(5, '0');
