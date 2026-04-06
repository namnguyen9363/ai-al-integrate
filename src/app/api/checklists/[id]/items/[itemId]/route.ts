import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checklistItems, checklists } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { id: checklistId, itemId } = await params;
    const body = await request.json();
    const { category, description, aiPrompt, severity, order } = body as {
      category?: "event" | "condition" | "custom_code" | "general";
      description?: string;
      aiPrompt?: string;
      severity?: "critical" | "warning" | "info";
      order?: number;
    };

    await db
      .update(checklistItems)
      .set({
        ...(category !== undefined ? { category } : {}),
        ...(description !== undefined
          ? { description: description.trim() }
          : {}),
        ...(aiPrompt !== undefined ? { aiPrompt: aiPrompt.trim() } : {}),
        ...(severity !== undefined ? { severity } : {}),
        ...(order !== undefined ? { order } : {}),
      })
      .where(eq(checklistItems.id, itemId));

    await db
      .update(checklists)
      .set({ updatedAt: new Date().toISOString() })
      .where(eq(checklists.id, checklistId));

    const updated = await db.query.checklistItems.findFirst({
      where: (c, { eq: e }) => e(c.id, itemId),
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { id: checklistId, itemId } = await params;
    await db.delete(checklistItems).where(eq(checklistItems.id, itemId));

    await db
      .update(checklists)
      .set({ updatedAt: new Date().toISOString() })
      .where(eq(checklists.id, checklistId));

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
