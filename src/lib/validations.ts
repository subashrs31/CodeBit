import { z } from "zod";

export const createProblemSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    slug: z.string().min(3).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens"),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
    description: z.string().min(10, "Description must be at least 10 characters"),
    constraints: z.string().optional(),
    hints: z.string().optional(),
    boilerplate: z.record(z.string(), z.string()).optional(),
    testCases: z
        .array(
            z.object({
                input: z.string(),
                expectedOutput: z.string(),
                isHidden: z.boolean().default(false),
            })
        )
        .optional(),
    categoryId: z.string().optional(),
    tagIds: z.array(z.string()).optional(),
    companyTags: z.array(z.string()).optional(),
    isPublished: z.boolean().default(false),
});

export const updateProblemSchema = createProblemSchema.partial();

export const createCategorySchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens"),
});

export const createTagSchema = z.object({
    name: z.string().min(2),
    slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
});

export type CreateProblemInput = z.infer<typeof createProblemSchema>;
export type UpdateProblemInput = z.infer<typeof updateProblemSchema>;
