import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checklists, checklistItems } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const checklist = await db.query.checklists.findFirst({
      where: (c, { eq: e }) => e(c.id, id),
    });

    if (!checklist) {
      return NextResponse.json(
        { error: "Checklist not found" },
        { status: 404 }
      );
    }

    const items = await db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.checklistId, id))
      .orderBy(checklistItems.order);

    return NextResponse.json({ data: { ...checklist, items } });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch checklist";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description } = body as {
      name?: string;
      description?: string;
    };

    await db
      .update(checklists)
      .set({
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(description !== undefined
          ? { description: description.trim() }
          : {}),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(checklists.id, id));

    const updated = await db.query.checklists.findFirst({
      where: (c, { eq: e }) => e(c.id, id),
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update checklist";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.delete(checklists).where(eq(checklists.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete checklist";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
