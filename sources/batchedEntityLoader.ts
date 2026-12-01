export type EntitiesByIds = {
  results: Record<string, any>;
  forbidden: string[];
  missing: string[];
};

export type BatchEndpoint = { missing: boolean };

type Waiting = { resolve: (value: any) => void };

const MISSING_ENDPOINT_STATUSES = [404, 405];

const statusOf = (error: any): number | undefined =>
  error?.extensions?.response?.status ?? error?.status;

export const createBatchedEntityLoader = (
  fetchBatch: (ids: string[]) => Promise<EntitiesByIds | null>,
  fetchOne: (id: string) => Promise<any>,
  {
    chunkSize = 200,
    endpoint = { missing: false },
  }: { chunkSize?: number; endpoint?: BatchEndpoint } = {}
) => {
  const loaded = new Map<string, Promise<any>>();
  let waiting = new Map<string, Waiting>();

  const fetchChunk = async (chunk: string[]) => {
    if (endpoint.missing) return null;
    try {
      return await fetchBatch(chunk);
    } catch (error) {
      if (MISSING_ENDPOINT_STATUSES.includes(statusOf(error) as number))
        endpoint.missing = true;
      return null;
    }
  };

  const loadChunk = async (chunk: string[], batch: Map<string, Waiting>) => {
    const answer = await fetchChunk(chunk);
    chunk.forEach((id) =>
      batch
        .get(id)!
        .resolve(
          !answer
            ? fetchOne(id)
            : id in answer.results
            ? answer.results[id]
            : id
        )
    );
  };

  const flush = async () => {
    const batch = waiting;
    waiting = new Map();
    const ids = [...batch.keys()];
    const chunks: string[][] = [];
    for (let i = 0; i < ids.length; i += chunkSize)
      chunks.push(ids.slice(i, i + chunkSize));
    await Promise.all(chunks.map((chunk) => loadChunk(chunk, batch)));
  };

  return (id: string): Promise<any> => {
    const known = loaded.get(id);
    if (known) return known;
    const result = new Promise<any>((resolve) => {
      if (waiting.size === 0) setImmediate(flush);
      waiting.set(id, { resolve });
    });
    loaded.set(id, result);
    return result;
  };
};
