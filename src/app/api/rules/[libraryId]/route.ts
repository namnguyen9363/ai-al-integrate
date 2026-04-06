import { NextResponse } from "next/server";
import { getRulesInLibrary } from "@/lib/adobe-reactor";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ libraryId: string }> }
) {
  try {
    const { libraryId } = await params;
    const rules = await getRulesInLibrary(libraryId);
    return NextResponse.json({ data: rules });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch rules";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
