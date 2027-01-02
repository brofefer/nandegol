#!/bin/sh
set -eu

# Solo recargar Nginx cuando se renueve el certificado de este sitio.
if [ "${RENEWED_LINEAGE:-}" = "/etc/letsencrypt/live/nandegol.fbdesk.com.py" ]; then
    /usr/sbin/nginx -t
    /bin/systemctl reload nginx
fi
