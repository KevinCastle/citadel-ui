export { joinIds } from '@kevincastle/citadel-core';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
