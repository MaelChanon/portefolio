import { Result, Schema } from 'effect';
import type { Lang } from '../i18n.ts';
import file from './portfolio.json';

// The site's content lives in `portfolio.json`, bundled at build time. These
// schemas describe that file. `vite.config.ts` decodes it when the dev server or
// the build starts, so a mistake in it stops them with a clear error instead of
// shipping a broken page.

/** A text written in each language of the site. */
const Localized = Schema.Struct({ fr: Schema.String, en: Schema.String });
type Localized = typeof Localized.Type;

export const Owner = Schema.Struct({
  firstName: Schema.String,
  lastName: Schema.String,
  role: Schema.String,
  /** URL of the profile photo, e.g. `/media/profile.jpeg` for a file in `public/media/`. */
  photo: Schema.String,
  linkedin: Schema.optionalKey(Schema.String),
  github: Schema.String,
});
export type Owner = typeof Owner.Type;

export const Technology = Schema.Struct({
  name: Schema.String,
  logo: Schema.String,
  /** Lights up the logo's hexagon on hover. */
  color: Schema.String,
  link: Schema.String,
  logoScale: Schema.optionalKey(Schema.Number),
});
export type Technology = typeof Technology.Type;

const ProjectEntry = Schema.Struct({
  name: Schema.String,
  description: Localized,
  github: Schema.String,
  playground: Schema.optionalKey(Schema.String),
  video: Schema.String,
  /** Keys of the `technologies` object. */
  technologies: Schema.Array(Schema.String),
});

/** A project in one language, with its technologies looked up. */
export const Project = Schema.Struct({
  ...ProjectEntry.fields,
  description: Schema.String,
  technologies: Schema.Array(Technology),
});
export type Project = typeof Project.Type;

export const Experience = Schema.Struct({
  company: Schema.String,
  title: Schema.String,
  logo: Schema.String,
  /** Any date `new Date()` reads, e.g. `2024-09-01`. */
  start: Schema.DateFromString,
  end: Schema.DateFromString,
  description: Schema.String,
});
export type Experience = typeof Experience.Type;

const OwnerEntry = Schema.Struct({ ...Owner.fields, role: Localized });

const ExperienceEntry = Schema.Struct({
  ...Experience.fields,
  title: Localized,
  description: Localized,
});

const PortfolioFile = Schema.Struct({
  owner: OwnerEntry,
  technologies: Schema.Record(Schema.String, Technology),
  projects: Schema.Array(ProjectEntry),
  experiences: Schema.Array(ExperienceEntry),
});

type ProjectWithTechnologies = Omit<typeof ProjectEntry.Type, 'technologies'> & {
  readonly technologies: ReadonlyArray<Technology>;
};

/** The whole content, in every language. */
interface PortfolioContent {
  readonly owner: typeof OwnerEntry.Type;
  readonly projects: ReadonlyArray<ProjectWithTechnologies>;
  /** Most recent first. */
  readonly experiences: ReadonlyArray<typeof ExperienceEntry.Type>;
}

/** The content in one language. */
export interface Portfolio {
  readonly owner: Owner;
  readonly projects: ReadonlyArray<Project>;
  /** Most recent first. */
  readonly experiences: ReadonlyArray<Experience>;
}

/** Decodes the content of `portfolio.json`, throwing on any mistake in it. */
export const decodePortfolio = (input: unknown): PortfolioContent => {
  const { owner, technologies, projects, experiences } = Schema.decodeUnknownResult(PortfolioFile)(input).pipe(
    Result.getOrThrowWith((error) => new Error(`portfolio.json: ${error.message}`))
  );
  return {
    owner,
    projects: projects.map((project) => ({
      ...project,
      technologies: project.technologies.map((key) => {
        const technology = technologies[key];
        if (technology === undefined) {
          throw new Error(`portfolio.json: project "${project.name}" uses the unknown technology "${key}"`);
        }
        return technology;
      }),
    })),
    experiences: [...experiences].sort((a, b) => b.start.getTime() - a.start.getTime()),
  };
};

const content = decodePortfolio(file);

const pick = (text: Localized, lang: Lang) => text[lang];

/** The content of `portfolio.json` in one language. */
export const portfolioIn = (lang: Lang): Portfolio => ({
  owner: { ...content.owner, role: pick(content.owner.role, lang) },
  projects: content.projects.map((project) => ({ ...project, description: pick(project.description, lang) })),
  experiences: content.experiences.map((experience) => ({
    ...experience,
    title: pick(experience.title, lang),
    description: pick(experience.description, lang),
  })),
});
