import { NextResponse } from "next/server";
import { db } from "~/server/db";
import { auth } from "~/server/auth";
import { issueDetailSelect, issueListSelect } from "~/server/issue-selects";
import { type Prisma } from "../../../../../generated/prisma";

const editableStatuses = ["REPORTED", "IN_PROGRESS", "RESOLVED", "REJECTED"];
const editablePriorities = ["URGENT", "HIGH", "MEDIUM", "LOW"];

function isStaff(role?: string) {
  return role === "ADMIN" || role === "CREW";
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  const exists = await db.issue.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!exists) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 });
  }

  const issue = await db.issue.update({
    where: { id },
    data: { views: { increment: 1 } },
    select: issueDetailSelect,
  });
  const viewerVote = session?.user?.id
    ? await db.vote.findUnique({
        where: { issueId_userId: { issueId: id, userId: session.user.id } },
        select: { id: true },
      })
    : null;

  return NextResponse.json({ ...issue, viewerHasVoted: !!viewerVote });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const session = await auth();
    if (!isStaff(session?.user?.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const data: Prisma.IssueUpdateInput = {};
    if (typeof body.status === "string" && editableStatuses.includes(body.status)) {
      data.status = body.status as Prisma.EnumIssueStatusFieldUpdateOperationsInput["set"];
    }
    if (typeof body.priority === "string" && editablePriorities.includes(body.priority)) {
      data.priority = body.priority as Prisma.EnumPriorityFieldUpdateOperationsInput["set"];
    }
    for (const key of ["title", "description", "location", "photo", "resolvedPhoto"] as const) {
      if (typeof body[key] === "string") data[key] = body[key];
    }

    const issue = await db.issue.update({
      where: { id },
      data,
      select: issueListSelect,
    });

    if (typeof body.status === "string" && editableStatuses.includes(body.status)) {
      const doneLabels =
        body.status === "RESOLVED"
          ? ["Verified", "In Progress", "Resolved"]
          : body.status === "IN_PROGRESS"
            ? ["Verified", "In Progress"]
            : body.status === "REPORTED"
              ? []
              : ["Verified"];

      await db.timelineItem.updateMany({
        where: { issueId: id, label: { in: ["Verified", "In Progress", "Resolved"] } },
        data: { done: false },
      });
      if (doneLabels.length) {
        await db.timelineItem.updateMany({
          where: { issueId: id, label: { in: doneLabels } },
          data: { done: true, timestamp: new Date() },
        });
      }
    }

    return NextResponse.json(issue);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await auth();
  if (!isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.issue.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
