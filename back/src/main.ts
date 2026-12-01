import * as NodeHttpServer from "@effect/platform-node/NodeHttpServer"
import * as NodeRuntime from "@effect/platform-node/NodeRuntime"
import { PortfolioApi } from "@portefolio/shared"
import { Config, Layer } from "effect"
import { HttpRouter, HttpStaticServer } from "effect/http"
import { HttpApiBuilder, HttpApiScalar } from "effect/http-api"
import { createServer } from "node:http"
import { fileURLToPath } from "node:url"
import { ApiHandlers } from "./http/handlers.ts"
import { STATIC_PREFIX } from "./MediaUrl.ts"

const ApiRoutes = HttpApiBuilder.layer(PortfolioApi, { openapiPath: "/api/openapi.json" }).pipe(
  Layer.provide(ApiHandlers)
)

const DocsRoute = HttpApiScalar.layer(PortfolioApi, { path: "/api/docs" })

const StaticFiles = Layer.unwrap(
  Config.String("STATIC_DIR").pipe(
    Config.withDefault(fileURLToPath(new URL("../public", import.meta.url))),
    Config.map((root) =>
      HttpStaticServer.layer({ root, prefix: STATIC_PREFIX, cacheControl: "public, max-age=86400" })
    )
  )
)

const Routes = Layer.mergeAll(ApiRoutes, DocsRoute, StaticFiles).pipe(
  Layer.provide(HttpRouter.cors())
)

const HttpServerLive = HttpRouter.serve(Routes).pipe(
  Layer.provide(NodeHttpServer.layerConfig(createServer, {
    port: Config.Port("PORT").pipe(Config.withDefault(4000))
  }))
)

Layer.launch(HttpServerLive).pipe(NodeRuntime.runMain)
