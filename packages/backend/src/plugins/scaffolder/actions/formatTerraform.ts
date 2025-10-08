import { createTemplateAction, executeShellCommand } from '@backstage/plugin-scaffolder-backend';
import path from 'path';

export const formatTerraformAction = () => {
  return createTemplateAction<{ workingDirectory: string }>({
    id: 'boxboat:format-terraform',
    schema: {
      input: {
        required: ['workingDirectory'],
        type: 'object',
        properties: {
          workingDirectory: {
            type: 'string',
            title: 'Working Directory',
            description: 'Working directory within the scaffolder workspace where the terraform code is'
          }
        },
      },
    },
    async handler(ctx) {
      await executeShellCommand({
        command: 'terraform',
        args: ['fmt', '-recursive'],
        logStream: ctx.logStream,
        options: {
          cwd: path.resolve(ctx.workspacePath, ctx.input.workingDirectory)
        }
      });

      ctx.logger.info(`Finished executing terraform fmt`);
    },
  });
};