import { createRouter } from '@backstage/plugin-permission-backend';
import {
  AuthorizeResult,
  PolicyDecision,
  isPermission
} from '@backstage/plugin-permission-common';
import {
  PermissionPolicy,
  PolicyQuery,
} from '@backstage/plugin-permission-node';
import { Router } from 'express';
import { PluginEnvironment } from '../types';
import { BackstageIdentityResponse } from '@backstage/plugin-auth-node';
import {
  catalogConditions,
  createCatalogConditionalDecision,
} from '@backstage/plugin-catalog-backend/alpha';
import {
  catalogEntityDeletePermission,
  catalogEntityReadPermission
} from '@backstage/plugin-catalog-common/alpha';

class TestPermissionPolicy implements PermissionPolicy {

  readonly adminGroupClaim: string;

  constructor(adminGroup: string) {
    this.adminGroupClaim = `group:default/${adminGroup}`;
  }

  async handle(
    request: PolicyQuery,
    user?: BackstageIdentityResponse,
  ): Promise<PolicyDecision> {

    // Admin group members can do everything
    if (user?.identity.ownershipEntityRefs.includes(this.adminGroupClaim)) {
      return { result: AuthorizeResult.ALLOW };
    }

    // Handle entities being read
    // This includes ALL entities: Templates, Components, Users, Groups, etc.
    if (isPermission(request.permission, catalogEntityReadPermission)) {
      return createCatalogConditionalDecision(
        request.permission,
        {
          anyOf: [

            // You can always see entities that you own
            catalogConditions.isEntityOwner({
              claims: user?.identity.ownershipEntityRefs ?? [],
            }),

            // You can always see templates that are public
            catalogConditions.hasLabel({
              label: 'speedboat.template/is-public'
            }),

            // You can always see users and groups
            catalogConditions.isEntityKind({
              kinds: ['User', 'Group']
            })
          ]
        }
      );
    }

    // Catalog entities can only be deleted by owners
    if (isPermission(request.permission, catalogEntityDeletePermission)) {
      return createCatalogConditionalDecision(
        request.permission,
        catalogConditions.isEntityOwner({
          claims: user?.identity.ownershipEntityRefs ?? [],
        }),
      );
    }

    // By default permissions are allow
    return { result: AuthorizeResult.ALLOW };
  }
}

export default async function createPlugin(
  env: PluginEnvironment,
): Promise<Router> {

  var adminGroup = env.config.getString('adminGroup');

  return await createRouter({
    config: env.config,
    logger: env.logger,
    discovery: env.discovery,
    policy: new TestPermissionPolicy(adminGroup),
    identity: env.identity,
  });
}