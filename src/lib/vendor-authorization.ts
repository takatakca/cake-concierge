/** Server-side bakery authorization decision, separate from order visibility.
 * Staff permissions are granted through an existing bakery_staff row, never
 * a client-supplied staff flag or JWT user_metadata.
 */
export function hasBakeryOperatorPermission(
  ownerId: string | null | undefined,
  actorId: string,
  isAdministrator: boolean,
  hasVerifiedStaffMembership = false,
): boolean {
  if (!actorId) return false;
  return ownerId === actorId || isAdministrator === true || hasVerifiedStaffMembership === true;
}
