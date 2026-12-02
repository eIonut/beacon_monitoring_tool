import { describe, expect, it } from 'vitest';

import { TargetError, validateIpAddress, validateTarget, validateUrl } from './address.js';

describe('validateIpAddress', () => {
  it.each([
    { name: 'loopback v4', ip: '127.0.0.1', wantErr: true },
    { name: 'loopback v6', ip: '::1', wantErr: true },
    { name: 'mapped loopback', ip: '::ffff:127.0.0.1', wantErr: true },
    { name: 'public', ip: '8.8.8.8', wantErr: false },
    { name: 'private 10.x', ip: '10.0.0.1', wantErr: true },
    { name: 'private 172.16.x', ip: '172.16.0.1', wantErr: true },
    { name: 'private 192.168.x', ip: '192.168.1.1', wantErr: true },
    { name: 'private v6', ip: 'fc00::1', wantErr: true },
    { name: 'link-local (cloud metadata)', ip: '169.254.169.254', wantErr: true },
    { name: 'link-local v6', ip: 'fe80::1', wantErr: true },
    { name: 'cgnat', ip: '100.64.0.1', wantErr: true },
    { name: 'multicast', ip: '224.0.0.1', wantErr: true },
    { name: 'unspecified v4', ip: '0.0.0.0', wantErr: true },
    { name: 'unspecified v6', ip: '::', wantErr: true },
    { name: 'mapped private', ip: '::ffff:192.168.1.1', wantErr: true },
    { name: 'public v6', ip: '2001:4860:4860::8888', wantErr: false },
  ])('$name ($ip)', ({ ip, wantErr }) => {
    if (wantErr) {
      expect(() => validateIpAddress(ip)).toThrow(TargetError);
    } else {
      expect(() => validateIpAddress(ip)).not.toThrow();
    }
  });
});

describe('validateUrl', () => {
  it.each([
    { name: 'metadata ip', url: 'http://169.254.169.254', wantErr: true },
    { name: 'ipv6 loopback', url: 'http://[::1]', wantErr: true },
    // URL rewrites this to [::ffff:7f00:1]; it must still be caught
    { name: 'ipv4-mapped loopback', url: 'http://[::ffff:127.0.0.1]', wantErr: true },
    { name: 'ftp scheme', url: 'ftp://8.8.8.8', wantErr: true },
    { name: 'bad port', url: 'http://8.8.8.8:8080', wantErr: true },
    { name: 'private ip', url: 'http://192.168.1.1', wantErr: true },
    { name: 'public http', url: 'http://8.8.8.8', wantErr: false },
    { name: 'public https port 443', url: 'https://8.8.8.8:443', wantErr: false },
    { name: 'empty', url: '', wantErr: true },
  ])('$name', ({ url, wantErr }) => {
    if (wantErr) {
      expect(() => validateUrl(url)).toThrow(TargetError);
    } else {
      expect(() => validateUrl(url)).not.toThrow();
    }
  });
});

describe('validateTarget', () => {
  it('rejects localhost because it resolves to loopback', async () => {
    await expect(validateTarget('http://localhost')).rejects.toThrow(/resolves to .*loopback/);
  });
});
