import { NextResponse } from "next/server";
import { db } from "~/server/db";
import { z } from "zod";
import { auth } from "~/server/auth";

const createCommentSchema = z.object({
  body: z.string().min(1),
  isOfficial: z.boolean().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const comments = await db.comment.findMany({
    where: { issueId: id },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json(comments);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body: unknown = await request.json();
    const parsed = createCommentSchema.parse(body);
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const isStaff = session.user.role === "ADMIN" || session.user.role === "CREW";

    const comment = await db.comment.create({
      data: {
        body: parsed.body,
        isOfficial: isStaff ? parsed.isOfficial ?? false : false,
        issueId: id,
        authorId: session.user.id,
      },
      include: {
        author: { select: { id: true, name: true, image: true } },
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
