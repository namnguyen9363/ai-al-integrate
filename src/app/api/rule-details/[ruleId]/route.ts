import { NextResponse } from "next/server";
import { getRuleDetails } from "@/lib/adobe-reactor";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ruleId: string }> }
) {
  try {
    const { ruleId } = await params;
    const details = await getRuleDetails(ruleId);
    return NextResponse.json({ data: details });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch rule details";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
