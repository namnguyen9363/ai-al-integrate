import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checklistItems } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getRuleDetails } from "@/lib/adobe-reactor";
import { validateRule } from "@/lib/ai-validator";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { ruleId, checklistId } = body as {
      ruleId: string;
      checklistId: string;
    };

    if (!ruleId || !checklistId) {
      return NextResponse.json(
        { error: "ruleId and checklistId are required" },
        { status: 400 }
      );
    }

    const items = await db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.checklistId, checklistId))
      .orderBy(checklistItems.order);

    if (items.length === 0) {
      return NextResponse.json(
        { error: "No checklist items found" },
        { status: 404 }
      );
    }

    const ruleDetail = await getRuleDetails(ruleId);
    const report = await validateRule(ruleDetail, items);

    return NextResponse.json({ data: report });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Validation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
