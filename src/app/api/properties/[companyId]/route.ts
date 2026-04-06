import { NextResponse } from "next/server";
import { searchProperties } from "@/lib/adobe-reactor";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ companyId: string }> }
) {
  try {
    const { companyId } = await params;
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") ?? undefined;
    const properties = await searchProperties(companyId, query);
    return NextResponse.json({ data: properties });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch properties";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
