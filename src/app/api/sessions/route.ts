import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { type, categoryId, level } = body;

  const learningSession = await prisma.learningSession.create({
    data: { userId: session.user.id, type, categoryId, level },
  });

  return NextResponse.json({ sessionId: learningSession.id }, { status: 201 });
}
