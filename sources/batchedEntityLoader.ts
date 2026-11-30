export type EntitiesByIds = {
  results: Record<string, any>;
  forbidden: string[];
  missing: string[];
};

type Waiting = { resolve: (value: any) => void };

export const createBatchedEntityLoader = (
  fetchBatch: (ids: string[]) => Promise<EntitiesByIds | null>,
  fetchOne: (id: string) => Promise<any>,
  chunkSize: number = 200
) => {
  const loaded = new Map<string, Promise<any>>();
  let waiting = new Map<string, Waiting>();

  const flush = async () => {
    const batch = waiting;
    waiting = new Map();
    const ids = [...batch.keys()];
    for (let i = 0; i < ids.length; i += chunkSize) {
      const chunk = ids.slice(i, i + chunkSize);
      let answer: EntitiesByIds | null = null;
      try {
        answer = await fetchBatch(chunk);
      } catch {
        answer = null;
      }
      if (!answer) {
        chunk.forEach((id) => batch.get(id)!.resolve(fetchOne(id)));
        continue;
      }
      chunk.forEach((id) =>
        batch.get(id)!.resolve(id in answer!.results ? answer!.results[id] : id)
      );
    }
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
