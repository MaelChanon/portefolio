import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiGroup, OpenApi } from "effect/http-api"
import { Experience, Logo, OwnerNotFound, OwnerProfile, Project } from "./domain.ts"

export class OwnersApi extends HttpApiGroup.make("owners")
  .add(
    HttpApiEndpoint.get("getById", "/:id", {
      params: { id: Schema.Int },
      success: OwnerProfile,
      error: OwnerNotFound
    })
  )
  .prefix("/owners")
{}

export class ProjectsApi extends HttpApiGroup.make("projects")
  .add(HttpApiEndpoint.get("list", "/", { success: Schema.Array(Project) }))
  .prefix("/projects")
{}

export class LogosApi extends HttpApiGroup.make("logos")
  .add(HttpApiEndpoint.get("list", "/", { success: Schema.Array(Logo) }))
  .prefix("/logos")
{}

export class ExperiencesApi extends HttpApiGroup.make("experiences")
  .add(HttpApiEndpoint.get("list", "/", { success: Schema.Array(Experience) }))
  .prefix("/experiences")
{}

export class PortfolioApi extends HttpApi.make("portfolio")
  .add(OwnersApi)
  .add(ProjectsApi)
  .add(LogosApi)
  .add(ExperiencesApi)
  .prefix("/api")
  .annotateMerge(OpenApi.annotations({ title: "Portfolio API" }))
{}
