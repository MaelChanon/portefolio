import { relations } from "drizzle-orm"
import { foreignKey, integer, pgTable, primaryKey, serial, text, timestamp } from "drizzle-orm/pg-core"

// Table and constraint names match the database originally created by Prisma,
// so an existing database needs no migration.

export const owners = pgTable("Owner", {
  id: serial("id").primaryKey(),
  firstname: text("firstname").notNull(),
  lastName: text("lastName").notNull(),
  role: text("role").notNull(),
  photo: text("photo").notNull(),
  linkedinLink: text("linkedinLink").notNull(),
  githubLink: text("githubLink").notNull()
})

export const projects = pgTable("Project", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  githubLink: text("githubLink").notNull(),
  videoLink: text("videoLink").notNull(),
  ownerId: integer("ownerId").notNull()
}, (table) => [
  foreignKey({ name: "Project_ownerId_fkey", columns: [table.ownerId], foreignColumns: [owners.id] })
    .onDelete("restrict")
    .onUpdate("cascade")
])

export const logos = pgTable("Logo", {
  id: serial("id").primaryKey(),
  photo: text("photo").notNull(),
  color: text("color").notNull(),
  link: text("link").notNull(),
  alt: text("alt").notNull()
})

export const projectLogos = pgTable("ProjectLogo", {
  logoId: integer("logoId").notNull(),
  projectId: integer("projectId").notNull()
}, (table) => [
  primaryKey({ name: "ProjectLogo_pkey", columns: [table.logoId, table.projectId] }),
  foreignKey({ name: "ProjectLogo_logoId_fkey", columns: [table.logoId], foreignColumns: [logos.id] })
    .onDelete("restrict")
    .onUpdate("cascade"),
  foreignKey({ name: "ProjectLogo_projectId_fkey", columns: [table.projectId], foreignColumns: [projects.id] })
    .onDelete("restrict")
    .onUpdate("cascade")
])

export const experiences = pgTable("Experience", {
  id: serial("id").primaryKey(),
  startDate: timestamp("startDate", { precision: 3, mode: "date" }).notNull(),
  endDate: timestamp("endDate", { precision: 3, mode: "date" }).notNull(),
  logo: text("logo").notNull(),
  // The column keeps its historical spelling, the API exposes `company`.
  company: text("compagny").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  ownerId: integer("ownerId").notNull()
}, (table) => [
  foreignKey({ name: "Experience_ownerId_fkey", columns: [table.ownerId], foreignColumns: [owners.id] })
    .onDelete("restrict")
    .onUpdate("cascade")
])

export const ownersRelations = relations(owners, ({ many }) => ({
  projects: many(projects),
  experiences: many(experiences)
}))

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(owners, { fields: [projects.ownerId], references: [owners.id] }),
  logos: many(projectLogos)
}))

export const logosRelations = relations(logos, ({ many }) => ({
  projects: many(projectLogos)
}))

export const projectLogosRelations = relations(projectLogos, ({ one }) => ({
  logo: one(logos, { fields: [projectLogos.logoId], references: [logos.id] }),
  project: one(projects, { fields: [projectLogos.projectId], references: [projects.id] })
}))

export const experiencesRelations = relations(experiences, ({ one }) => ({
  owner: one(owners, { fields: [experiences.ownerId], references: [owners.id] })
}))
