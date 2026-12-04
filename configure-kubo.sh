#!/bin/sh
set -eu

ipfs config Addresses.API /ip4/127.0.0.1/tcp/5001
ipfs config Addresses.Gateway /ip4/0.0.0.0/tcp/8080
ipfs config --json DNS.Resolvers '{"eth.":"https://dns.ethna.me/dns-query"}'

ipfs config --json Gateway.NoDNSLink true
ipfs config --json Gateway.PublicGateways '{
  "*.eth": {"Paths": [], "UseSubdomains": false, "NoDNSLink": false},
  "*.*.eth": {"Paths": [], "UseSubdomains": false, "NoDNSLink": false},
  "*.*.*.eth": {"Paths": [], "UseSubdomains": false, "NoDNSLink": false},
  "*.*.*.*.eth": {"Paths": [], "UseSubdomains": false, "NoDNSLink": false},
  "ipns-site.ethna.invalid": {
    "Paths": ["/ipns"],
    "UseSubdomains": true,
    "NoDNSLink": true,
    "DeserializedResponses": true
  }
}'
ipfs config --json Gateway.ExposeRoutingAPI false
ipfs config --json Gateway.DisableHTMLErrors true
ipfs config Gateway.RetrievalTimeout 55s
ipfs config Gateway.MaxRequestDuration 3m
ipfs config --json Gateway.MaxConcurrentRequests 40
ipfs config Ipns.MaxCacheTTL 5m

ipfs config Datastore.StorageMax 8GB
ipfs config --json Datastore.StorageGCWatermark 80
ipfs config Datastore.GCPeriod 15m
