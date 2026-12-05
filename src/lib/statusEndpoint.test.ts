import { describe, expect, it } from 'vitest'
import { statusEndpoint } from './statusEndpoint'

const noFile = () => undefined

describe('statusEndpoint', () => {
  it('uses STATUS_ENDPOINT verbatim when set', () => {
    expect(statusEndpoint({ STATUS_ENDPOINT: 'http://example.test:9' }, () => '192.0.2')).toBe(
      'http://example.test:9',
    )
  })

  it('builds the MacMini address (.15:8765) from LAN_PREFIX', () => {
    expect(statusEndpoint({ LAN_PREFIX: ' 192.0.2 ' }, () => '198.51.100')).toBe(
      'http://192.0.2.15:8765',
    )
  })

  it('falls back to the prefix file when LAN_PREFIX is unset or blank', () => {
    expect(statusEndpoint({}, () => '198.51.100\n')).toBe('http://198.51.100.15:8765')
    expect(statusEndpoint({ LAN_PREFIX: '  ' }, () => '198.51.100')).toBe(
      'http://198.51.100.15:8765',
    )
  })

  it('refuses a missing prefix, naming the file and both overrides', () => {
    expect(() => statusEndpoint({}, noFile)).toThrow(/~\/\.config\/lan-prefix.*LAN_PREFIX.*STATUS_ENDPOINT/)
  })

  it('refuses anything but exactly three octets', () => {
    for (const bad of ['192.0', '192.0.2.1', '192.0.x', 'example.test']) {
      expect(() => statusEndpoint({ LAN_PREFIX: bad }, noFile)).toThrow(/three octets/)
    }
  })

  it('treats a blank STATUS_ENDPOINT as unset', () => {
    expect(statusEndpoint({ STATUS_ENDPOINT: '', LAN_PREFIX: '192.0.2' }, noFile)).toBe(
      'http://192.0.2.15:8765',
    )
  })
})
