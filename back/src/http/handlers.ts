import { PortfolioApi } from "@portefolio/shared"
import { Effect, Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Portfolio } from "../Portfolio.ts"

// Database failures are unexpected: they become defects, answered with a 500.

const OwnersHandlers = HttpApiBuilder.group(
  PortfolioApi,
  "owners",
  Effect.fn(function*(handlers) {
    const portfolio = yield* Portfolio
    return handlers.handle("getById", ({ params }) =>
      portfolio.getOwnerProfile(params.id).pipe(Effect.catchTag("DatabaseError", Effect.die)))
  })
)

const ProjectsHandlers = HttpApiBuilder.group(
  PortfolioApi,
  "projects",
  Effect.fn(function*(handlers) {
    const portfolio = yield* Portfolio
    return handlers.handle("list", () => Effect.orDie(portfolio.listProjects()))
  })
)

const LogosHandlers = HttpApiBuilder.group(
  PortfolioApi,
  "logos",
  Effect.fn(function*(handlers) {
    const portfolio = yield* Portfolio
    return handlers.handle("list", () => Effect.orDie(portfolio.listLogos()))
  })
)

const ExperiencesHandlers = HttpApiBuilder.group(
  PortfolioApi,
  "experiences",
  Effect.fn(function*(handlers) {
    const portfolio = yield* Portfolio
    return handlers.handle("list", () => Effect.orDie(portfolio.listExperiences()))
  })
)

export const ApiHandlersNoDeps = Layer.mergeAll(
  OwnersHandlers,
  ProjectsHandlers,
  LogosHandlers,
  ExperiencesHandlers
)

export const ApiHandlers = ApiHandlersNoDeps.pipe(Layer.provide(Portfolio.layer))
