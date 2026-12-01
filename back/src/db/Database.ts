import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Config, Context, Effect, Layer, Redacted, Schema } from "effect"
import { Pool } from "pg"
import * as schema from "./schema.ts"

export type Drizzle = NodePgDatabase<typeof schema>

export class DatabaseError extends Schema.TaggedError<DatabaseError>()("DatabaseError", {
  cause: Schema.Defect()
}) {}

export class Database extends Context.Service<Database, {
  /** Runs a Drizzle query, turning a rejected promise into a typed `DatabaseError`. */
  use<A>(query: (db: Drizzle) => Promise<A>): Effect.Effect<A, DatabaseError>
}>()("portefolio-back/db/Database") {
  static readonly layer = Layer.effect(
    Database,
    Effect.gen(function*() {
      const url = yield* Config.Redacted("DATABASE_URL")

      const pool = yield* Effect.acquireRelease(
        Effect.sync(() => new Pool({ connectionString: Redacted.value(url) })),
        (pool) => Effect.promise(() => pool.end())
      )
      const db = drizzle({ client: pool, schema })

      const use = <A>(query: (db: Drizzle) => Promise<A>) =>
        Effect.tryPromise({
          try: () => query(db),
          catch: (cause) => new DatabaseError({ cause })
        }).pipe(Effect.withSpan("Database.use"))

      return Database.of({ use })
    })
  )
}
