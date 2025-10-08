import { createTemplateAction } from '@backstage/plugin-scaffolder-backend';
import got, { Method } from 'got';

type KeyValuePair = {
  [key: string]: string;
};

type HttpResponse = {
  code: string,
  headers: any,
  body: any
};

async function callHttp(url: string, method: Method, options?: {
  headers?: any | null,
  jsonBody?: any | null,
  formBody?: any | null
}): Promise<HttpResponse> {

  var gotOptions: any = {};
  gotOptions.method = method

  if (options) {
    if (options.headers) gotOptions.headers = options.headers;
    if (options.jsonBody) gotOptions.json = options.jsonBody;
    if (options.formBody) gotOptions.form = options.formBody;
  }

  let gotResponse = await got(url, gotOptions) as any;

  return {
    headers: gotResponse.headers,
    code: gotResponse.statusCode.toString(),
    body: gotResponse.body
  }
}

export const httpCallAction = () => {
  return createTemplateAction<{
      url: string,
      method: Method,
      headers?: KeyValuePair,
      jsonBody?: any,
      formBody?: any
    }>({
    id: 'boxboat:http-call',
    description:
      'Makes an HTTP call to any endpoint.',
    schema: {
      input: {
        required: ['url', 'method'],
        type: 'object',
        properties: {
          url: {
            title: 'Url',
            description: 'The url you want to make a call to',
            type: 'string',
          },
          method: {
            title: 'Method',
            type: 'string',
            description: 'The method of the http request',
            enum: [
              'GET',
              'POST',
              'PUT',
              'PATCH',
              'HEAD',
              'DELETE',
              'OPTIONS',
              'TRACE',
              'get',
              'post',
              'put',
              'patch',
              'head',
              'delete',
              'options',
              'trace'
            ],
          },
          headers: {
            title: 'Request headers',
            description: 'The request headers for the http call',
            type: 'object',
          },
          jsonBody: {
            title: 'JSON request body',
            description: 'The JSON body of the HTTP request. Will set the content type header automatically if not already set.',
            type: 'object',
          },
          formBody: {
            title: 'FORM request body',
            description: 'The FORM body of the HTTP request. Will set the content type header automatically if not already set.',
            type: 'object',
          }
        },
      },
      output: {
        type: 'object',
        properties: {
          responseCode: {
            title: 'Response Code',
            type: 'string',
          },
          responseHeaders: {
            title: 'Response Headers',
            type: 'object',
          },
          responseBody: {
            title: 'Response Body',
            type: 'object',
          },
        },
      },
    },

    async handler(ctx) {

      const { input } = ctx;

      var response = await callHttp(input.url, input.method, {
        headers: input.headers,
        jsonBody: input.jsonBody,
        formBody: input.formBody
      });

      ctx.output('responseCode', response.code);
      ctx.output('responseHeaders', response.headers);
      ctx.output('responseBody', response.body);

      ctx.logger.info(JSON.stringify(response));
    },
  });
};