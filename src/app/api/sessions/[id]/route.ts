import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateStreak } from "@/lib/streak";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { score, totalItems, correctItems } = body;

  const updated = await prisma.learningSession.update({
    where: { id },
    data: { finishedAt: new Date(), score, totalItems, correctItems },
  });

  await updateStreak(session.user.id);

  return NextResponse.json({ session: updated });
}
