import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { normalizePhone, sanitizeText } from "./authUtil";
import { getUserBySessionToken } from "./users";

export const create = internalMutation({
  args: {
    sessionToken: v.optional(v.string()),
    userName: v.string(),
    userPhone: v.string(),
    interestBenefit: v.string(),
    planName: v.optional(v.string()),
    consultTime: v.string(),
    status: v.optional(v.string()),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    const id = await ctx.db.insert("consultations", {
      userId: user ? user._id : undefined,
      userName: sanitizeText(args.userName, 60),
      userPhone: sanitizeText(args.userPhone, 24),
      interestBenefit: sanitizeText(args.interestBenefit, 120),
      planName: args.planName ? sanitizeText(args.planName, 60) : undefined,
      consultTime: sanitizeText(args.consultTime, 60),
      status: args.status ? sanitizeText(args.status, 30) : "대기중",
      date: sanitizeText(args.date, 40),
    });

    if (user) {
      await ctx.db.insert("notifications", {
        email: user.email,
        title: "상담 신청이 접수되었습니다",
        body: `${sanitizeText(args.interestBenefit, 80)} · ${sanitizeText(args.consultTime, 40)}`,
        type: "consultation",
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    return id;
  },
});

export const list = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("consultations").order("desc").take(200);
  },
});

export const listBySession = internalQuery({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) return { ok: false as const, items: [] };

    const byUser = await ctx.db
      .query("consultations")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(50);

    const normalized = normalizePhone(user.phone);
    const seen = new Set(byUser.map((r) => r._id));
    const merged = [...byUser];

    if (normalized) {
      const byExact = await ctx.db
        .query("consultations")
        .withIndex("by_userPhone", (q) => q.eq("userPhone", user.phone))
        .order("desc")
        .take(50);
      for (const row of byExact) {
        if (!seen.has(row._id)) {
          seen.add(row._id);
          merged.push(row);
        }
      }
    }

    merged.sort((a, b) => b._creationTime - a._creationTime);
    return { ok: true as const, items: merged.slice(0, 50) };
  },
});

export const updateStatus = internalMutation({
  args: {
    id: v.id("consultations"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: sanitizeText(args.status, 30) });
  },
});

export const remove = internalMutation({
  args: {
    id: v.id("consultations"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const clearAll = internalMutation({
  args: {},
  handler: async (ctx) => {
    const records = await ctx.db.query("consultations").take(200);
    for (const record of records) {
      await ctx.db.delete(record._id);
    }
  },
});
