/** Une IDs para aria-describedby sin duplicar ni dejar espacios vacíos. */
export function joinIds(...ids: Array<string | false | null | undefined>): string | undefined {
  const list = [...new Set(ids.flatMap((id) => (id ? id.split(/\s+/) : [])).filter(Boolean))];
  return list.length ? list.join(' ') : undefined;
}
