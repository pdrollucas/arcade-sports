// Small helpers for working with the page (the markup lives in media/index.html).

export const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Clones a <template> from the page. */
export function cloneTemplate(id: string): DocumentFragment {
  return ($(id) as HTMLTemplateElement).content.cloneNode(true) as DocumentFragment;
}

/** Finds the element marked with data-field="..." inside a cloned template. */
export function field<T extends HTMLElement = HTMLElement>(root: ParentNode, name: string): T {
  return root.querySelector<T>(`[data-field="${name}"]`)!;
}

/** Arcade-style score: 12 becomes "00012". */
export const formatScore = (n: number) => String(Number(n) || 0).padStart(5, '0');
