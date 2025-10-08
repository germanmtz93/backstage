#!/bin/sh
set -e

# Run command with node if the first argument contains a "-" or is not a system command. The last
# part inside the "{}" is a workaround for the following bug in ash/dash:
# https://bugs.debian.org/cgi-bin/bugreport.cgi?bug=874264
if [ "${1#-}" != "${1}" ] || [ -z "$(command -v "${1}")" ] || { [ -f "${1}" ] && ! [ -x "${1}" ]; }; then
  set -- node "$@"
fi

echo "The file is $AZURE_FEDERATED_TOKEN_FILE. Tenant ID is $AZURE_TENANT_ID. Client ID is $AZURE_CLIENT_ID."

# Log in using managed identity through workload identity federation
az login --service-principal --tenant $AZURE_TENANT_ID -u $AZURE_CLIENT_ID --federated-token "$(cat $AZURE_FEDERATED_TOKEN_FILE)"

exec "$@"