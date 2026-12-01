CREATE TABLE "Experience" (
	"id" serial PRIMARY KEY NOT NULL,
	"startDate" timestamp (3) NOT NULL,
	"endDate" timestamp (3) NOT NULL,
	"logo" text NOT NULL,
	"compagny" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"ownerId" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Logo" (
	"id" serial PRIMARY KEY NOT NULL,
	"photo" text NOT NULL,
	"color" text NOT NULL,
	"link" text NOT NULL,
	"alt" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Owner" (
	"id" serial PRIMARY KEY NOT NULL,
	"firstname" text NOT NULL,
	"lastName" text NOT NULL,
	"role" text NOT NULL,
	"photo" text NOT NULL,
	"linkedinLink" text NOT NULL,
	"githubLink" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ProjectLogo" (
	"logoId" integer NOT NULL,
	"projectId" integer NOT NULL,
	CONSTRAINT "ProjectLogo_pkey" PRIMARY KEY("logoId","projectId")
);
--> statement-breakpoint
CREATE TABLE "Project" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"githubLink" text NOT NULL,
	"videoLink" text NOT NULL,
	"ownerId" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "Experience" ADD CONSTRAINT "Experience_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "public"."Owner"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ProjectLogo" ADD CONSTRAINT "ProjectLogo_logoId_fkey" FOREIGN KEY ("logoId") REFERENCES "public"."Logo"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ProjectLogo" ADD CONSTRAINT "ProjectLogo_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "Project" ADD CONSTRAINT "Project_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "public"."Owner"("id") ON DELETE restrict ON UPDATE cascade;