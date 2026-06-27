import { prisma } from "./prisma";

export async function updateStreak(userId: string): Promise<void> {
  const streak = await prisma.streak.upsert({
    where: { userId },
    create: { userId, currentStreak: 1, longestStreak: 1, lastActivityAt: new Date() },
    update: {},
  });

  const now = new Date();
  const last = streak.lastActivityAt;

  if (!last) {
    await prisma.streak.update({
      where: { userId },
      data: { currentStreak: 1, longestStreak: 1, lastActivityAt: now },
    });
    return;
  }

  const diffDays = Math.floor((now.getTime() - last.getTime()) / 86_400_000);

  if (diffDays === 0) return; // already counted today

  const newCurrent = diffDays === 1 ? streak.currentStreak + 1 : 1;
  const newLongest = Math.max(streak.longestStreak, newCurrent);

  await prisma.streak.update({
    where: { userId },
    data: { currentStreak: newCurrent, longestStreak: newLongest, lastActivityAt: now },
  });
}
