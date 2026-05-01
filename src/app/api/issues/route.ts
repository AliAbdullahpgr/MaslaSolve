import { NextResponse } from "next/server";
import { db } from "~/server/db";
import { z } from "zod";
import { embedIssueText } from "~/lib/gemini";
import { auth } from "~/server/auth";
import { issueListSelect } from "~/server/issue-selects";
import { type Prisma } from "../../../../generated/prisma";

const statuses = ["REPORTED", "IN_PROGRESS", "RESOLVED", "REJECTED"] as const;
const categories = ["POTHOLE", "GARBAGE", "TRAFFIC", "STREETLIGHT", "SEWAGE", "WATER", "OTHER"] as const;
const priorities = ["URGENT", "HIGH", "MEDIUM", "LOW"] as const;

function includes<const T extends readonly string[]>(values: T, value: string | null): value is T[number] {
  return !!value && values.includes(value);
}

const createIssueSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.enum(["POTHOLE", "GARBAGE", "TRAFFIC", "STREETLIGHT", "SEWAGE", "WATER", "OTHER"]),
  priority: z.enum(["URGENT", "HIGH", "MEDIUM", "LOW"]).default("MEDIUM"),
  location: z.string().min(1),
  area: z.string().min(1),
  lat: z.number().optional(),
  lng: z.number().optional(),
  photo: z.string().optional(),
  isAnonymous: z.boolean().default(false),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const area = searchParams.get("area");
  const priority = searchParams.get("priority");
  const q = searchParams.get("q")?.trim();
  const limit = Math.min(
    Math.max(Number(searchParams.get("limit") ?? 100) || 100, 1),
    300,
  );
  const skip = Math.max(Number(searchParams.get("skip") ?? 0) || 0, 0);

  const whereFilter: Prisma.IssueWhereInput = {};
  if (includes(statuses, status)) whereFilter.status = status;
  if (includes(categories, category)) whereFilter.category = category;
  if (area) whereFilter.area = area;
  if (includes(priorities, priority)) whereFilter.priority = priority;
  if (q) {
    whereFilter.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { location: { contains: q, mode: "insensitive" } },
      { area: { contains: q, mode: "insensitive" } },
      { id: { contains: q, mode: "insensitive" } },
    ];
  }
  const rawIssues = await db.issue.findMany({
    where: whereFilter,
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
    select: issueListSelect,
  });

  return NextResponse.json(rawIssues);
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    const parsed = createIssueSchema.parse(body);

    const description = parsed.description ?? "No description provided";
    const embeddingText = `${parsed.category} | ${parsed.area} | ${parsed.title} | ${description}`;
    const embedding = (await embedIssueText(embeddingText)) ?? [];

    const issue = await db.issue.create({
      data: {
        ...parsed,
        description,
        embedding,
        reporterId: session.user.id,
        status: "REPORTED",
        timeline: {
          create: [
            { label: "Reported", done: true },
            { label: "Verified", done: false },
            { label: "In Progress", done: false },
            { label: "Resolved", done: false },
          ],
        },
      },
      include: {
        timeline: true,
      },
    });

    return NextResponse.json(issue, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
