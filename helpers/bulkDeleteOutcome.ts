import { GraphQLError } from 'graphql';

export type BulkDeleteResponse = {
  parent_job_id: string;
  failed?: Record<string, string>;
};

// Nothing deleted means there is no job worth showing: surface the reasons instead.
export const bulkDeleteJobId = (
  ids: string[],
  response: BulkDeleteResponse
): string => {
  const failed = response.failed ?? {};
  if (ids.length > 0 && ids.every((id) => id in failed))
    throw new GraphQLError(Object.values(failed).join('\n'), {
      extensions: { statusCode: 409 },
    });
  return response.parent_job_id;
};
