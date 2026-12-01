import { Experience, Logo, OwnerNotFound, OwnerProfile, Project } from "@portefolio/shared"
import { asc, desc } from "drizzle-orm"
import { Context, Effect, Layer } from "effect"
import { Database, type DatabaseError } from "./db/Database.ts"
import * as schema from "./db/schema.ts"
import { MediaUrl } from "./MediaUrl.ts"

type LogoRow = typeof schema.logos.$inferSelect
type ExperienceRow = typeof schema.experiences.$inferSelect
type ProjectRow = typeof schema.projects.$inferSelect & {
  readonly logos: ReadonlyArray<{ readonly logo: LogoRow }>
}

const projectsWithLogos = {
  orderBy: asc(schema.projects.id),
  with: { logos: { with: { logo: true } } }
} as const

export class Portfolio extends Context.Service<Portfolio, {
  getOwnerProfile(id: number): Effect.Effect<OwnerProfile, OwnerNotFound | DatabaseError>
  listProjects(): Effect.Effect<ReadonlyArray<Project>, DatabaseError>
  listLogos(): Effect.Effect<ReadonlyArray<Logo>, DatabaseError>
  listExperiences(): Effect.Effect<ReadonlyArray<Experience>, DatabaseError>
}>()("portefolio-back/Portfolio") {
  static readonly layerNoDeps = Layer.effect(
    Portfolio,
    Effect.gen(function*() {
      const database = yield* Database
      const media = yield* MediaUrl

      const toLogo = (row: LogoRow): Logo => ({ ...row, photo: media.fromFile(row.photo) })

      const toProject = ({ logos, ...row }: ProjectRow): Project => ({
        ...row,
        videoLink: media.fromFile(row.videoLink),
        logos: logos.map(({ logo }) => toLogo(logo))
      })

      const toExperience = (row: ExperienceRow): Experience => ({
        ...row,
        logo: media.fromFile(row.logo)
      })

      const getOwnerProfile = Effect.fn("Portfolio.getOwnerProfile")(function*(id: number) {
        const owner = yield* database.use((db) =>
          db.query.owners.findFirst({
            where: (owners, { eq }) => eq(owners.id, id),
            with: {
              projects: projectsWithLogos,
              experiences: { orderBy: desc(schema.experiences.startDate) }
            }
          })
        )
        if (owner === undefined) {
          return yield* new OwnerNotFound({ id })
        }
        return {
          ...owner,
          photo: media.fromFile(owner.photo),
          projects: owner.projects.map(toProject),
          experiences: owner.experiences.map(toExperience)
        }
      })

      const listProjects = Effect.fn("Portfolio.listProjects")(function*() {
        const rows = yield* database.use((db) => db.query.projects.findMany(projectsWithLogos))
        return rows.map(toProject)
      })

      const listLogos = Effect.fn("Portfolio.listLogos")(function*() {
        const rows = yield* database.use((db) => db.query.logos.findMany({ orderBy: asc(schema.logos.id) }))
        return rows.map(toLogo)
      })

      const listExperiences = Effect.fn("Portfolio.listExperiences")(function*() {
        const rows = yield* database.use((db) =>
          db.query.experiences.findMany({ orderBy: desc(schema.experiences.startDate) })
        )
        return rows.map(toExperience)
      })

      return Portfolio.of({ getOwnerProfile, listProjects, listLogos, listExperiences })
    })
  )

  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([Database.layer, MediaUrl.layer])
  )
}
