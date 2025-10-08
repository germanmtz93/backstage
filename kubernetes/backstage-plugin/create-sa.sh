#!/bin/bash

# This file will create a service account, assign the necessary cluster role to it, and output
# the service account's token to feed into Backstage config

echo "Creating the service account and assigning role..."
kubectl apply -f ./cluster-role.yaml
kubectl apply -f ./service-account.yaml

echo "The service account was successfully created. Its token is: "
kubectl -n backstage get secret backstage-token \
-o jsonpath='{.data.token}'