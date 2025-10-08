# [Backstage](https://backstage.io)

## Running Locally

In order to run backstage locally you will need to create a local app configuration file overwriting some defaults of the app-config.yaml file. This file should exist at the root of the backstage directory alongside the app-config.yaml file and should be named **app-config.local.yaml**.

Here is a sample app-config.local.yaml file. Replace the lines marked with #TODO comments with the appropriate values. You will need to receive/generate credentials for the development Backstage Github application for the replaced values.

```
auth:
  environment: production
  providers:
    github:
      production:
        clientId: change-me # TODO - The client id for the Backstage Github app goes here
        clientSecret: change-me # TODO - Your client secret for the Backstage Github app goes here

backend:
  auth:
    keys:
      - secret: bananagram
  database:
    client: better-sqlite3
    connection: ':memory:'
  cache:
    store: memory
    
integrations:
  github:
  - host: github.com
    apps:
    - appId: change-me # TODO - The id of the Backstage Github app goes here
      webhookUrl: http://banana
      clientId: change-me # TODO - The client id for the Backstage Github app goes here
      clientSecret: change-me # TODO - Your client secret for the Backstage Github app goes here
      webhookSecret: banana
      privateKey: |
        -----BEGIN RSA PRIVATE KEY-----
        # TODO - Your private key for the Backstage Github app goes here 
        -----END RSA PRIVATE KEY-----

catalog:
  locations:
    - type: file
      target: ../../../backstage-templates/scaffolder-templates/terraform-repository/template.yaml
      rules:
        - allow: [Template]
    # Other templates go here

kubernetes:
  serviceLocatorMethod:
    type: 'multiTenant'
  clusterLocatorMethods:
    - type: 'config'
      clusters:
        - url: 'https://your-cluster-url-here:443' # TODO - Update with the url for your kubernetes cluster
          name: backstage-demo
          authProvider: 'serviceAccount'
          serviceAccountToken: 'sa-token-here' # TODO - Update with a token for a service account with the correct perms
          caData: 'base-64-ca-here' # TODO - Update with the base64 encoded CA cert for your cluster
```

Once the app-config.local.yaml file exists you can run backstage using the following commands:
- This command will start the frontend ```yarn start```
- This command will start the backend and allow debugging ```yarn start-backend --inspect```