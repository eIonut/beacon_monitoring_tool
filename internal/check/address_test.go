package check

import (
	"context"
	"testing"
)

func TestAddressValidation(t *testing.T) {
	tests := []struct {
		name    string
		ip      string
		wantErr bool
	}{
		{"loopback v4", "127.0.0.1", true},
		{"loopback v6", "::1", true},
		{"mapped loopback", "::ffff:127.0.0.1", true},
		{"public", "8.8.8.8", false},
		{"private 10.x", "10.0.0.1", true},
		{"private 172.16.x", "172.16.0.1", true},
		{"private 192.168.x", "192.168.1.1", true},
		{"private v6", "fc00::1", true},
		{"link-local (cloud metadata)", "169.254.169.254", true},
		{"link-local v6", "fe80::1", true},
		{"cgnat", "100.64.0.1", true},
		{"multicast", "224.0.0.1", true},
		{"unspecified v4", "0.0.0.0", true},
		{"unspecified v6", "::", true},
		{"mapped private", "::ffff:192.168.1.1", true},
		{"public v6", "2001:4860:4860::8888", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validateIPAddress(tt.ip)
			if (err != nil) != tt.wantErr {
				t.Errorf("got err=%v, wantErr=%v", err, tt.wantErr)
			}
		})
	}
}

func TestValidateURL(t *testing.T) {
	tests := []struct {
		name    string
		url     string
		wantErr bool
	}{
		{"metadata ip", "http://169.254.169.254", true},
		{"ipv6 loopback", "http://[::1]", true},
		{"ftp scheme", "ftp://8.8.8.8", true},
		{"bad port", "http://8.8.8.8:8080", true},
		{"private ip", "http://192.168.1.1", true},
		{"public http", "http://8.8.8.8", false},
		{"public https port 443", "https://8.8.8.8:443", false},
		{"empty", "", true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validateURL(tt.url)
			if (err != nil) != tt.wantErr {
				t.Errorf("got err=%v, wantErr=%v", err, tt.wantErr)
			}
		})
	}
}

func TestValidateTargetLocalhost(t *testing.T) {
	_, err := ValidateTarget(context.Background(), "http://localhost")
	if err == nil {
		t.Error("expected localhost to be rejected")
	}
}
