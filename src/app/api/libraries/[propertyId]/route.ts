import { NextResponse } from "next/server";
import { getLibraries } from "@/lib/adobe-reactor";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ propertyId: string }> }
) {
  try {
    const { propertyId } = await params;
    const libraries = await getLibraries(propertyId);
    return NextResponse.json({ data: libraries });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch libraries";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
