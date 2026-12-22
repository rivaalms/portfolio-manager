#!/bin/sh
# Jalanin RustFS khusus proyek ini dan bikin bucket-nya kalau belum ada.
set -eu
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a
mkdir -p .data/rustfs

RUSTFS_ACCESS_KEY="$S3_ACCESS_KEY_ID" RUSTFS_SECRET_KEY="$S3_SECRET_ACCESS_KEY" \
  rustfs --address "${S3_ENDPOINT#*://}" --console-address 127.0.0.1:9001 .data/rustfs &
pid=$!
trap 'kill $pid 2>/dev/null' EXIT INT TERM

s3() { # method path -> kode HTTP
  printf 'user = "%s:%s"\n' "$S3_ACCESS_KEY_ID" "$S3_SECRET_ACCESS_KEY" |
    curl -s -o /dev/null -w '%{http_code}' -K - --aws-sigv4 "aws:amz:$S3_REGION:s3" -X "$1" "$S3_ENDPOINT/$2"
}

tries=0
until curl -s -o /dev/null "$S3_ENDPOINT/health"; do
  kill -0 $pid 2>/dev/null || { echo "RustFS gagal jalan" >&2; exit 1; }
  tries=$((tries + 1)); [ $tries -lt 60 ] || { echo "RustFS nggak merespons" >&2; exit 1; }
  sleep 0.5
done

for bucket in "$S3_BUCKET" "$S3_BUCKET-test"; do
  [ "$(s3 GET "$bucket")" = 200 ] || {
    code=$(s3 PUT "$bucket")
    [ "$code" = 200 ] || { echo "Gagal bikin bucket $bucket (HTTP $code)" >&2; exit 1; }
  }
done
echo "RustFS siap di $S3_ENDPOINT"
wait $pid
