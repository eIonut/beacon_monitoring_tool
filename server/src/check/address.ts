import type { LookupAddress } from 'node:dns';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

import ipaddr from 'ipaddr.js';

/** A monitor or webhook target that must not be requested (SEC-1, SEC-2, FR-5). */
export class TargetError extends Error {
  override name = 'TargetError';
}

// ipaddr.js names each special-purpose range. These are the ones SEC-1 refuses,
// with the message to report. IPv4 `private` is 10/8, 172.16/12 and 192.168/16;
// its IPv6 counterpart is `uniqueLocal` (fc00::/7).
const BLOCKED_RANGES: Readonly<Record<string, string>> = {
  loopback: 'loopback address not allowed',
  private: 'private address not allowed',
  uniqueLocal: 'private address not allowed',
  linkLocal: 'link-local address not allowed',
  multicast: 'multicast address not allowed',
  unspecified: 'unspecified address not allowed',
  carrierGradeNat: 'carrier-grade NAT address not allowed',
};

/** Throws a TargetError unless `ip` is a public IPv4 or IPv6 address. */
export function validateIpAddress(ip: string): void {
  // net.isIP is strict (no "0x7f.1" or "2130706433" forms), so parse only what it accepts.
  if (isIP(ip) === 0) {
    throw new TargetError(`not a valid ip: ${ip}`);
  }

  // process() turns an IPv4-mapped IPv6 address (::ffff:127.0.0.1) into plain IPv4,
  // so it is judged by the IPv4 rules instead of slipping through as "IPv6 unicast".
  const range = ipaddr.process(ip).range();

  const reason = BLOCKED_RANGES[range];
  if (reason) {
    throw new TargetError(reason);
  }
}

/** URL.hostname keeps the brackets around IPv6 literals: "[::1]" -> "::1". */
function hostnameOf(url: URL): string {
  const host = url.hostname;
  return host.startsWith('[') && host.endsWith(']') ? host.slice(1, -1) : host;
}

/**
 * Checks scheme, port and (for a literal IP) the address, without any network access.
 * Returns the parsed URL.
 */
export function validateUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new TargetError('invalid url');
  }

  // check 1: scheme
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new TargetError('only http and https are allowed');
  }

  // check 2: port. URL drops a default port, so "" means 80 for http and 443 for https.
  if (url.port !== '' && url.port !== '80' && url.port !== '443') {
    throw new TargetError('only ports 80 and 443 are allowed');
  }

  // check 3: address
  const host = hostnameOf(url);
  if (host === '') {
    throw new TargetError('missing host');
  }
  if (isIP(host) !== 0) {
    // a literal IP like 169.254.169.254: check it now
    validateIpAddress(host);
  }

  // a name like example.com needs a DNS lookup: see validateTarget
  return url;
}

/**
 * Checks a URL and returns the public addresses it resolves to.
 * Every address must be public: one bad answer rejects the whole target.
 */
export async function validateTarget(raw: string): Promise<LookupAddress[]> {
  const url = validateUrl(raw);
  const host = hostnameOf(url);

  // literal IP: validateUrl already checked it, nothing to look up
  if (isIP(host) !== 0) {
    const addr = ipaddr.process(host);
    return [{ address: addr.toString(), family: addr.kind() === 'ipv4' ? 4 : 6 }];
  }

  // a name: ask the system resolver (same as the connection would, including /etc/hosts)
  let addrs: LookupAddress[];
  try {
    addrs = await lookup(host, { all: true, order: 'verbatim' });
  } catch (err) {
    throw new TargetError(`lookup ${host} failed`, { cause: err });
  }
  if (addrs.length === 0) {
    throw new TargetError(`${host} resolved to no addresses`);
  }

  for (const a of addrs) {
    try {
      validateIpAddress(a.address);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      throw new TargetError(`${host} resolves to ${a.address}: ${reason}`, { cause: err });
    }
  }

  return addrs;
}
