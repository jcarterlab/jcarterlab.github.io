import { z } from "zod";

// What the frontmatter at the top of each Markdown file must look like.
// A file that doesn't match fails the build with a message naming the
// file and the field (see parseEntry), rather than quietly publishing a
// post with no date or a broken card.

// YAML reads `date: 2026-12-02` as a Date, but a quoted date (or one
// typed by the editor) arrives as a string. Accept both, reject
// anything that isn't a real day, and keep it as "YYYY-MM-DD" so it
// sorts and prints the same everywhere and never shifts by a time zone.
const day = z
  .union([z.date(), z.string()])
  .transform((value, ctx) => {
    const text = value instanceof Date ? value.toISOString().slice(0, 10) : value.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "must be a date written as YYYY-MM-DD" });
      return z.NEVER;
    }
    return text;
  });

const tag = z
  .string()
  .trim()
  .min(1)
  .transform((value) => value.toLowerCase());

const common = {
  title: z.string().trim().min(1, "can't be empty"),
  date: day,
  summary: z.string().trim().min(1, "can't be empty"),
  tags: z.array(tag).default([]),
  draft: z.boolean().default(false),
  updated: day.optional(),
  cover: z
    .string()
    .trim()
    .regex(/^\/media\/[^\s]+$/, "must be an image in /media/, e.g. /media/cover.jpg")
    .optional(),
};

export const blogSchema = z.object(common).strict();

// Case studies describe my own projects and businesses (ReceptionWiz,
// say) as well as client work, so nothing about a client is required.
export const workSchema = z
  .object({
    ...common,
    // A larger picture for the top of the case study's own page, when
    // the card's cover is cropped too tightly to fill the page's width.
    // Without one the page shows the cover.
    pageImage: z
      .string()
      .trim()
      .regex(/^\/media\/[^\s]+$/, "must be an image in /media/, e.g. /media/page.jpg")
      .optional(),
    client: z.string().trim().min(1).optional(),
    role: z.string().trim().min(1).optional(),
    year: z.number().int().min(2000).max(2100).optional(),
    outcome: z.string().trim().min(1).optional(),
    // A headline number for the card, e.g. "80–90%" with "lower LLM
    // costs". Short, so it fits large on a phone.
    figure: z.string().trim().min(1).max(12, "keep it to 12 characters or fewer").optional(),
    figureLabel: z.string().trim().min(1).max(40, "keep it to 40 characters or fewer").optional(),
  })
  .strict()
  .refine((data) => Boolean(data.figure) === Boolean(data.figureLabel), {
    message: "figure and figureLabel go together: give both or neither",
    path: ["figure"],
  });

// The travel photos at the bottom of the About page (content/travel.md):
// a heading, the photos in order with their captions, and a short story
// as the body. Every photo needs a caption: it's also the alt text.
export const travelSchema = z
  .object({
    title: z.string().trim().min(1, "can't be empty"),
    photos: z
      .array(
        z
          .object({
            src: z
              .string()
              .trim()
              .regex(/^\/media\/[^\s]+$/, "must be an image in /media/, e.g. /media/travel/photo.jpg"),
            caption: z.string().trim().min(1, "can't be empty"),
          })
          .strict(),
      )
      .min(1, "needs at least one photo"),
  })
  .strict();

export type TravelFrontmatter = z.infer<typeof travelSchema>;
export type BlogFrontmatter = z.infer<typeof blogSchema>;
export type WorkFrontmatter = z.infer<typeof workSchema>;
