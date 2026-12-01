package check

import (
	"context"
	"fmt"
	"net"
	"net/netip"
	"net/url"
)

var cgnat = netip.MustParsePrefix("100.64.0.0/10")

func validateIPAddress(ip string) error {
	addr, err := netip.ParseAddr(ip)
	if err != nil {
		return fmt.Errorf("not a valid ip: %w", err)
	}

	addr = addr.Unmap()

	if addr.IsLoopback() {
		return fmt.Errorf("loopback address not allowed")
	}

	if addr.IsPrivate() {
		return fmt.Errorf("private address not allowed")
	}

	if addr.IsLinkLocalUnicast() {
		return fmt.Errorf("link-local address not allowed")
	}

	if addr.IsMulticast() {
		return fmt.Errorf("multicast address not allowed")
	}

	if addr.IsUnspecified() {
		return fmt.Errorf("unspecified address not allowed")
	}

	if cgnat.Contains(addr) {
		return fmt.Errorf("carrier-grade NAT address not allowed")
	}

	return nil
}

func validateURL(raw string) error {
	u, err := url.Parse(raw) // split the URL into parts: scheme, host, port...
	if err != nil {
		return fmt.Errorf("invalid url: %w", err)
	}

	// check 1: scheme
	if u.Scheme != "http" && u.Scheme != "https" {
		return fmt.Errorf("only http and https are allowed")
	}

	// check 2: port ("" means none was written, which is fine)
	port := u.Port()
	if port != "" && port != "80" && port != "443" {
		return fmt.Errorf("only ports 80 and 443 are allowed")
	}

	// check 3: address
	host := u.Hostname() // just the host, without port or [brackets]
	if host == "" {
		return fmt.Errorf("missing host")
	}
	if _, err := netip.ParseAddr(host); err == nil {
		// the host is a literal IP like 169.254.169.254, so reuse your function
		return validateIPAddress(host)
	}

	// host is a name like example.com: needs a DNS lookup (next step)
	return nil
}

// ValidateTarget checks a URL and returns the public IPs it resolves to.
func ValidateTarget(ctx context.Context, raw string) ([]netip.Addr, error) {
	if err := validateURL(raw); err != nil {
		return nil, err
	}

	u, _ := url.Parse(raw) // can't fail, validateURL just parsed it
	host := u.Hostname()

	// literal IP: validateURL already checked it, nothing to look up
	if addr, err := netip.ParseAddr(host); err == nil {
		return []netip.Addr{addr.Unmap()}, nil
	}

	// a name like example.com: ask DNS which IPs it points to
	addrs, err := net.DefaultResolver.LookupNetIP(ctx, "ip", host)
	if err != nil {
		return nil, fmt.Errorf("lookup %s: %w", host, err)
	}
	if len(addrs) == 0 {
		return nil, fmt.Errorf("%s resolved to no addresses", host)
	}

	// EVERY returned IP must be public, one bad one rejects the whole thing
	for _, a := range addrs {
		if err := validateIPAddress(a.String()); err != nil {
			return nil, fmt.Errorf("%s resolves to %s: %w", host, a, err)
		}
	}

	return addrs, nil
}
