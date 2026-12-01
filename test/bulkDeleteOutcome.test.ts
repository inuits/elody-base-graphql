import { describe, expect, it } from 'vitest';
import { GraphQLError } from 'graphql';
import { bulkDeleteJobId } from '../helpers/bulkDeleteOutcome';

describe('bulkDeleteJobId', () => {
  it('returns the job id when the items were deleted', () => {
    expect(bulkDeleteJobId(['A'], { parent_job_id: 'job-1', failed: {} })).toBe(
      'job-1'
    );
  });

  it('returns the job id when only some items failed, so the job page shows them', () => {
    expect(
      bulkDeleteJobId(['A', 'B'], { parent_job_id: 'job-1', failed: { A: 'no' } })
    ).toBe('job-1');
  });

  it('throws a 409 with the reasons when nothing was deleted', () => {
    let error: GraphQLError | undefined;
    try {
      bulkDeleteJobId(['A'], {
        parent_job_id: 'job-1',
        failed: { A: "Function 'Techniek' is still assigned" },
      });
    } catch (thrown) {
      error = thrown as GraphQLError;
    }

    expect(error?.message).toBe("Function 'Techniek' is still assigned");
    expect(error?.extensions.statusCode).toBe(409);
  });

  it('accepts responses from an API that does not report failures yet', () => {
    expect(bulkDeleteJobId(['A'], { parent_job_id: 'job-1' })).toBe('job-1');
  });
});
