/**
 * The Aprimo tenant subdomain.
 *
 * This value is interpolated into `https://{env}.dam.aprimo.com` and handed to
 * `window.open`, so it is the plugin's one security-critical setting: anything
 * that can introduce a separator retargets the pop-up to another origin.
 */

/**
 * A single DNS label, lower case.
 *
 * A browser lowercases the host when it serialises an origin, and the reply is
 * matched against the tenant URL exactly, so an uppercase subdomain builds a
 * URL no reply can match. Normalise with `normalizeEnvironment` first.
 */
const SUBDOMAIN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function isValidEnvironment(value: string): boolean {
  return SUBDOMAIN.test(value);
}

/**
 * Prepares a configured value for validation and use. Case is folded rather
 * than rejected so a studio configured with "Contoso" is helped rather than
 * scolded -- the plugin has no settings screen to correct it on.
 */
export function normalizeEnvironment(value: string): string {
  return value.trim().toLowerCase();
}
