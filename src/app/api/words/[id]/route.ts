import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const [word, progress] = await Promise.all([
    prisma.word.findUnique({ where: { id }, include: { category: true } }),
    prisma.wordProgress.findUnique({
      where: { userId_wordId: { userId: session.user.id, wordId: id } },
    }),
  ]);

  if (!word) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ word, progress });
}
