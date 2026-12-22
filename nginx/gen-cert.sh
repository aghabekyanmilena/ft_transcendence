#!/bin/sh
# Run by the nginx image entrypoint before nginx starts.
# Generates a self-signed certificate once; it is kept in the `certs` volume.
set -e

CERT_DIR=/etc/nginx/certs

if [ ! -f "$CERT_DIR/cert.pem" ] || [ ! -f "$CERT_DIR/key.pem" ]; then
    echo "gen-cert: creating self-signed certificate for localhost"
    mkdir -p "$CERT_DIR"
    openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
        -subj "/CN=localhost" \
        -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" \
        -keyout "$CERT_DIR/key.pem" -out "$CERT_DIR/cert.pem"
fi
