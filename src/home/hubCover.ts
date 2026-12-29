/**
 * Whether a chapter fully covers the hero. The hero stays in the page behind
 * it, so its waves check this to stop drawing where nobody can see them.
 */
let hubCovered = false;
export const isHubCovered = () => hubCovered;
export function setHubCovered(next: boolean) {
  hubCovered = next;
}
