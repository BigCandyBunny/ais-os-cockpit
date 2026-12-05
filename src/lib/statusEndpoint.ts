// The dev proxy's target. The status endpoint lives on the MacMini (host
// octet .15, VMID-style convention); the LAN prefix is a fact about the
// machine, never about this public repo. STATUS_ENDPOINT wins, else
// LAN_PREFIX, else ~/.config/lan-prefix (the file proxmox-estate and
// claude-vm-standard read). No fallback: a guessed prefix would proxy to the
// wrong host, or to the real prefix, which is what this keeps out of git.

export type Env = Record<string, string | undefined>

const THREE_OCTETS = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/

export function statusEndpoint(env: Env, readPrefixFile: () => string | undefined): string {
  const explicit = env.STATUS_ENDPOINT?.trim()
  if (explicit) return explicit
  const prefix = env.LAN_PREFIX?.trim() || readPrefixFile()?.trim() || ''
  if (!prefix) {
    throw new Error(
      'no LAN prefix: write the first three octets to ~/.config/lan-prefix, or set LAN_PREFIX (or STATUS_ENDPOINT)',
    )
  }
  if (!THREE_OCTETS.test(prefix)) {
    throw new Error('LAN prefix (from LAN_PREFIX or ~/.config/lan-prefix) must be exactly three octets, like 192.0.2')
  }
  return `http://${prefix}.15:8765`
}
