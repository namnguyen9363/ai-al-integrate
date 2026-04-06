import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checklistItems, checklists } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const items = await db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.checklistId, id))
      .orderBy(checklistItems.order);
    return NextResponse.json({ data: items });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch items";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: checklistId } = await params;
    const body = await request.json();
    const { category, description, aiPrompt, severity, order } = body as {
      category: "event" | "condition" | "custom_code" | "general";
      description: string;
      aiPrompt: string;
      severity?: "critical" | "warning" | "info";
      order?: number;
    };

    if (!category || !description?.trim() || !aiPrompt?.trim()) {
      return NextResponse.json(
        { error: "category, description, and aiPrompt are required" },
        { status: 400 }
      );
    }

    const id = uuidv4();

    await db.insert(checklistItems).values({
      id,
      checklistId,
      category,
      description: description.trim(),
      aiPrompt: aiPrompt.trim(),
      severity: severity ?? "warning",
      order: order ?? 0,
    });

    await db
      .update(checklists)
      .set({ updatedAt: new Date().toISOString() })
      .where(eq(checklists.id, checklistId));

    const created = await db.query.checklistItems.findFirst({
      where: (c, { eq: e }) => e(c.id, id),
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
