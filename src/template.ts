/** Replaces each {{name}} in `template` with `values[name]` (or nothing if there is no such value). */
export function fillTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => values[name] ?? '');
}
