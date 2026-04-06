import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checklists } from "@/lib/db/schema";
import { v4 as uuidv4 } from "uuid";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const all = await db
      .select()
      .from(checklists)
      .orderBy(desc(checklists.updatedAt));
    return NextResponse.json({ data: all });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch checklists";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description } = body as {
      name: string;
      description?: string;
    };

    if (!name?.trim()) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    await db.insert(checklists).values({
      id,
      name: name.trim(),
      description: description?.trim() ?? null,
      createdAt: now,
      updatedAt: now,
    });

    const created = await db.query.checklists.findFirst({
      where: (c, { eq }) => eq(c.id, id),
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create checklist";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
