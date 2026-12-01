import * as NodeRuntime from "@effect/platform-node/NodeRuntime"
import { sql } from "drizzle-orm"
import { Effect } from "effect"
import { Database } from "./Database.ts"
import { experiences, logos, owners, projectLogos, projects } from "./schema.ts"

// Test data for a local database. It empties the portfolio tables first, so it
// can be run again at any time. Media columns hold file names from `public/`.
// With `--if-empty`, it leaves a database that already has an owner alone.

const ifEmpty = process.argv.includes("--if-empty")

const seed = Effect.gen(function*() {
  const database = yield* Database

  if (ifEmpty) {
    const existing = yield* database.use((db) => db.select({ id: owners.id }).from(owners).limit(1))
    if (existing.length > 0) {
      return yield* Effect.log("Database already has data, skipping the seed")
    }
  }

  const counts = yield* database.use((db) =>
    db.transaction(async (tx) => {
      await tx.execute(
        sql`TRUNCATE "ProjectLogo", "Project", "Logo", "Experience", "Owner" RESTART IDENTITY CASCADE`
      )

      const [owner] = await tx.insert(owners).values({
        firstname: "Maël",
        lastName: "Chanon",
        role: "ingénieur logiciel",
        photo: "profile.jpeg",
        linkedinLink: "https://www.linkedin.com/in/chanon-mael/",
        githubLink: "https://github.com/MaelChanon"
      }).returning()

      const logoRows = await tx.insert(logos).values([
        { photo: "HTML.png", alt: "HTML", color: "#db7b37", link: "https://developer.mozilla.org/fr/docs/Web/HTML" },
        { photo: "JS.png", alt: "JS", color: "#e0e031", link: "https://developer.mozilla.org/fr/docs/Web/JavaScript" },
        { photo: "python.png", alt: "Python", color: "#45db37", link: "https://www.python.org" },
        { photo: "PHP.png", alt: "PHP", color: "#af37db", link: "https://www.php.net" }
      ]).returning()
      const [html, js, python, php] = logoRows

      const projectRows = await tx.insert(projects).values([
        {
          name: "Particles JS Clone",
          description:
            "Je me suis amusé à essayer de reproduire l'effet de particules JS. Ce n'était pas un long projet mais je me suis amusé.",
          githubLink: "https://github.com/MaelChanon/particle-js-clone",
          videoLink: "particles-js-clone.mp4",
          ownerId: owner!.id
        },
        {
          name: "Semi de Paris",
          description:
            "Après avoir participé au semi-marathon de Paris, j'ai remarqué que l'API des résultats était publique. J'ai donc créé un script pour récupérer les données et les analyser.",
          githubLink: "https://github.com/MaelChanon/semi-de-paris-2024-analyse-python",
          videoLink: "semi-de-paris.mp4",
          ownerId: owner!.id
        },
        {
          name: "Birdmap",
          description:
            "Pour l'école, nous devions concevoir un outil web utilisant une carte Leaflet. Nous avons créé une application pour suivre des études zoologiques grâce à l'API de Movebank.",
          githubLink: "https://github.com/printAlexis/Birdmap",
          videoLink: "birdmap.mp4",
          ownerId: owner!.id
        }
      ]).returning()
      const [particles, semi, birdmap] = projectRows

      const links = await tx.insert(projectLogos).values([
        { projectId: particles!.id, logoId: html!.id },
        { projectId: particles!.id, logoId: js!.id },
        { projectId: semi!.id, logoId: python!.id },
        { projectId: birdmap!.id, logoId: php!.id }
      ]).returning()

      const jobs = await tx.insert(experiences).values([
        {
          startDate: new Date("2024-09-01T00:00:00Z"),
          endDate: new Date("2027-08-31T00:00:00Z"),
          logo: "coddity.png",
          company: "Coddity",
          title: "Coddity, apprenti développeur fullstack",
          description:
            "Alternance dans le cadre de mon cycle ingénieur apprenti à l'UTC. Infogérance d'un site intranet de gestion administrative de formations, avec Next et GraphQL.",
          ownerId: owner!.id
        },
        {
          startDate: new Date("2022-09-01T00:00:00Z"),
          endDate: new Date("2024-08-31T00:00:00Z"),
          logo: "capgemini.png",
          company: "Capgemini",
          title: "Capgemini, apprenti ingénieur logiciel",
          description:
            "Alternance dans le cadre de mon bachelor en informatique. Infogérance d'un ensemble de sites publics avec Nuxt et Api.JS.",
          ownerId: owner!.id
        }
      ]).returning()

      return { projects: projectRows.length, logos: logoRows.length, projectLogos: links.length, experiences: jobs.length }
    })
  )

  yield* Effect.log("Database seeded", counts)
})

seed.pipe(Effect.provide(Database.layer), NodeRuntime.runMain)
