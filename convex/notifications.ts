import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { sanitizeText } from "./authUtil";
import { getUserBySessionToken } from "./users";

export const registerPushToken = internalMutation({
  args: {
    sessionToken: v.optional(v.string()),
    token: v.string(),
    platform: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) {
      return { success: false, message: "로그인이 필요합니다." };
    }
    const existing = await ctx.db
      .query("pushTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    const now = new Date().toISOString();
    if (existing) {
      await ctx.db.patch(existing._id, {
        email: user.email,
        platform: sanitizeText(args.platform, 20),
        updatedAt: now,
      });
      return { success: true, id: existing._id };
    }

    const id = await ctx.db.insert("pushTokens", {
      email: user.email,
      token: sanitizeText(args.token, 512),
      platform: sanitizeText(args.platform, 20),
      updatedAt: now,
    });
    return { success: true, id };
  },
});

export const createForSession = internalMutation({
  args: {
    sessionToken: v.string(),
    title: v.string(),
    body: v.string(),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) return { success: false, message: "로그인이 필요합니다." };
    const id = await ctx.db.insert("notifications", {
      email: user.email,
      title: sanitizeText(args.title, 100),
      body: sanitizeText(args.body, 500),
      type: sanitizeText(args.type, 30),
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    return { success: true, id };
  },
});

export const listBySession = internalQuery({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) return { ok: false as const, items: [] };
    const items = await ctx.db
      .query("notifications")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .order("desc")
      .take(50);
    return { ok: true as const, items };
  },
});

export const markAllAsReadBySession = internalMutation({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) return { success: false };
    const items = await ctx.db
      .query("notifications")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .take(200);
    for (const item of items) {
      if (!item.isRead) {
        await ctx.db.patch(item._id, { isRead: true });
      }
    }
    return { success: true };
  },
});
