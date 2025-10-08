import { createTemplateAction } from '@backstage/plugin-scaffolder-backend';
import { Config } from '@backstage/config';

export const fetchEnvironmentAction = (config: Config) => {
  return createTemplateAction<{ workingDirectory: string }>({
    id: 'boxboat:fetch-environment',
    async handler(ctx) {
      var environmentSettings = config.get('scaffolder.environment')!;
      ctx.output('settings', environmentSettings);
    },
  });
};