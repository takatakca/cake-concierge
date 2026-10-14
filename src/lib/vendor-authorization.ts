/** Server-side bakery authorization decision, separate from order visibility. */
export function hasBakeryOperatorPermission(
  ownerId: string | null | undefined,
  actorId: string,
  isAdministrator: boolean,
): boolean {
  if (!actorId) return false;
  return ownerId === actorId || isAdministrator === true;
}
