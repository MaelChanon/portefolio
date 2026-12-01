import { Query } from '@effect/ui';
import { OwnerNotFound, OwnerProfile, PortfolioApi } from '@portefolio/shared';
import { Effect, Schema } from 'effect';
import { HttpApiClient } from 'effect/http-api';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

/** The API could not be reached, or answered with something unexpected. */
export class ProfileUnavailable extends Schema.TaggedError<ProfileUnavailable>()(
  'ProfileUnavailable',
  { reason: Schema.String }
) {}

/**
 * The owner's full profile (projects and experiences included), fetched with
 * the typed client derived from the shared `PortfolioApi` contract.
 */
export class GetOwnerProfile extends Query.Service<GetOwnerProfile>()('portfolio/GetOwnerProfile', {
  args: { id: Schema.Int },
  success: OwnerProfile,
  error: Schema.Union([OwnerNotFound, ProfileUnavailable]),
  staleTime: '5 minutes',
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(PortfolioApi, { baseUrl: apiUrl });
      return ({ id }) =>
        client.owners
          .getById({ params: { id } })
          .pipe(
            Effect.mapError((error) =>
              error._tag === 'OwnerNotFound'
                ? error
                : new ProfileUnavailable({ reason: error.message })
            )
          );
    })
  );
}
