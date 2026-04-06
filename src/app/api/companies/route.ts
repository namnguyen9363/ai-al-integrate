import { NextResponse } from "next/server";
import { getCompanies } from "@/lib/adobe-reactor";

export async function GET() {
  try {
    const companies = await getCompanies();
    return NextResponse.json({ data: companies });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch companies";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
