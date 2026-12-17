/** Shared query surface for Postgres and the local PGlite stand-in. */
export type Sql = {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
  exec(text: string): Promise<unknown>;
};

export type Db = Sql & {
  transaction<T>(fn: (tx: Sql) => Promise<T>): Promise<T>;
};
