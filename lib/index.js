/**
 * dsh-cozy-water-cat — Host Half (Cordis Plugin)
 * Client UI and live Agent running-state detection run directly inside the DSH browser shell
 * via `shell.overlay` and `GlobalStandardProps.useSessionStatus`.
 */
export const name = 'dsh-cozy-water-cat'

export function apply() {
  // No host-side side effects required; package.json#dsh.client registers the browser overlay.
}
