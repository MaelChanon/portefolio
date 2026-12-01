import { Config, Context, Effect, Layer } from "effect"

/** Path under which the files of the static folder are served. */
export const STATIC_PREFIX = "/public"

/**
 * Media columns (photos, logos, videos) store a bare file name. This service
 * turns it into the public URL served by the static file route.
 */
export class MediaUrl extends Context.Service<MediaUrl, {
  fromFile(file: string): string
}>()("portefolio-back/MediaUrl") {
  static readonly layer = Layer.effect(
    MediaUrl,
    Effect.gen(function*() {
      const port = yield* Config.Port("PORT").pipe(Config.withDefault(4000))
      const publicUrl = yield* Config.String("PUBLIC_URL").pipe(
        Config.withDefault(`http://localhost:${port}`)
      )
      const base = `${publicUrl.replace(/\/+$/, "")}${STATIC_PREFIX}`

      return MediaUrl.of({
        fromFile: (file) => `${base}/${encodeURIComponent(file.split("/").pop() ?? file)}`
      })
    })
  )
}
