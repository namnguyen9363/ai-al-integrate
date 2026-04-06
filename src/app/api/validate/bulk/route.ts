import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checklistItems } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getRuleDetails } from "@/lib/adobe-reactor";
import { validateRules } from "@/lib/ai-validator";
import type { BulkValidationReport } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { ruleIds, checklistId, checklistName } = body as {
      ruleIds: string[];
      checklistId: string;
      checklistName: string;
    };

    if (!ruleIds?.length || !checklistId) {
      return NextResponse.json(
        { error: "ruleIds array and checklistId are required" },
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

    const ruleDetails = await Promise.all(
      ruleIds.map((id) => getRuleDetails(id))
    );

    const reports = await validateRules(ruleDetails, items);

    const bulkReport: BulkValidationReport = {
      checklistId,
      checklistName: checklistName ?? "Checklist",
      reports,
      totalRules: reports.length,
      passedRules: reports.filter((r) => r.overallPass).length,
      failedRules: reports.filter((r) => !r.overallPass).length,
      validatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ data: bulkReport });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Bulk validation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
