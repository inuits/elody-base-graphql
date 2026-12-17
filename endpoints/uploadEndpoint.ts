import { AuthRESTDataSource } from '../auth/AuthRESTDataSource';
import { AuthTokenManager } from '../auth/authTokenManager';
import { Express, Request, Response } from 'express';
import { extractErrorCode, getClientOrigin } from '../helpers/helpers';
import { getCurrentEnvironment } from '../environment';
import { Environment } from '../types/environmentTypes';
import { orderEndpointUrl } from './orderEndpointUrl';

// Only the upstream status and body reach the client (the PWA shows body.errors); no internal URLs or stack.
export const uploadErrorBody = (exception: any): string => {
  const upstream = exception?.extensions?.response;
  return JSON.stringify(
    upstream
      ? {
          extensions: {
            response: { status: upstream.status, body: upstream.body },
          },
        }
      : { message: 'Upload failed.' }
  );
};

// Checked before reading the body, so an anonymous caller cannot make us buffer it.
export const rejectedWithoutToken = async (
  request: Request,
  response: Response,
  clientIp?: string,
  clientOrigin?: string
): Promise<boolean> => {
  try {
    await new AuthTokenManager(
      getCurrentEnvironment(),
      request.session,
      clientIp,
      clientOrigin
    ).getValidToken();
    return false;
  } catch (exception) {
    response
      .status(extractErrorCode(exception))
      .end(uploadErrorBody(exception));
    return true;
  }
};

export const applyUploadEndpoint = (app: Express) => {
  app.post('/api/upload/xml', async (request: Request, response: Response) => {
    const env: Environment = getCurrentEnvironment();
    if (await rejectedWithoutToken(request, response)) return;
    try {
      const datasource = new AuthRESTDataSource({
        environment: env,
        session: request.session,
      });
      let xml = '';
      request.on('data', (chunk: any) => {
        xml += chunk.toString();
      });

      request.on('end', async () => {
        try {
          const result = await datasource.post(
            `${env.api.collectionApiUrl}/marc21/v1/batch?xml_type=${request.query.upload_type}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'text/xml',
              },
              body: xml,
            }
          );

          response.status(200).setHeader('Content-Type', 'text/xml');
          response.end(JSON.stringify('success'));
        } catch (exception: any) {
          response
            .status(extractErrorCode(exception))
            .end(uploadErrorBody(exception));
        }
      });
    } catch (exception) {
      response
        .status(extractErrorCode(exception))
        .end(uploadErrorBody(exception));
    }
  });

  app.post(`/api/upload/csv`, async (request: Request, response: Response) => {
    const clientIp: string = request.headers['x-forwarded-for'] as string;
    const clientOrigin: string | undefined = getClientOrigin(request.headers);
    if (await rejectedWithoutToken(request, response, clientIp, clientOrigin))
      return;
    let csv = '';
    request.on('data', (chunk: any) => {
      csv += chunk.toString();
    });

    request.on('end', async () => {
      const env: Environment = getCurrentEnvironment();
      try {
        const datasource = new AuthRESTDataSource({
          environment: env,
          session: request.session,
          clientIp,
          clientOrigin,
        });
        const result = await datasource.post(
          orderEndpointUrl(
            env.api.collectionApiUrl,
            request.query.parentId as string,
            {
              relation_type: request.query['relation_type'] as
                | string
                | undefined,
            }
          ),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'text/csv',
            },
            body: csv,
          }
        );
        response.status(200).setHeader('Content-Type', 'text/csv');
        response.end();
      } catch (exception: any) {
        response
          .status(extractErrorCode(exception))
          .end(uploadErrorBody(exception));
      }
    });
  });
};
