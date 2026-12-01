import { Schema } from "effect"

export const Logo = Schema.Struct({
  id: Schema.Int,
  photo: Schema.String,
  color: Schema.String,
  link: Schema.String,
  alt: Schema.String
})
export type Logo = typeof Logo.Type

export const Project = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  description: Schema.String,
  githubLink: Schema.String,
  videoLink: Schema.String,
  ownerId: Schema.Int,
  logos: Schema.Array(Logo)
})
export type Project = typeof Project.Type

export const Experience = Schema.Struct({
  id: Schema.Int,
  startDate: Schema.Date,
  endDate: Schema.Date,
  logo: Schema.String,
  company: Schema.String,
  title: Schema.String,
  description: Schema.String,
  ownerId: Schema.Int
})
export type Experience = typeof Experience.Type

export const Owner = Schema.Struct({
  id: Schema.Int,
  firstname: Schema.String,
  lastName: Schema.String,
  role: Schema.String,
  photo: Schema.String,
  linkedinLink: Schema.String,
  githubLink: Schema.String
})
export type Owner = typeof Owner.Type

export const OwnerProfile = Schema.Struct({
  ...Owner.fields,
  projects: Schema.Array(Project),
  experiences: Schema.Array(Experience)
})
export type OwnerProfile = typeof OwnerProfile.Type

export class OwnerNotFound extends Schema.TaggedError<OwnerNotFound>()(
  "OwnerNotFound",
  { id: Schema.Int },
  { httpApiStatus: 404 }
) {}
