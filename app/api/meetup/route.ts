import { NextResponse } from "next/server";

import { getMeetupPosterData } from "./_lib/meetup-service";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const result = await getMeetupPosterData(
    body && typeof body === "object" && "url" in body
      ? body.url
      : undefined,
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json(result.data);
}
