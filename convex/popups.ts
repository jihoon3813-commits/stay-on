import { internalMutation, internalQuery } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { sanitizeText } from "./authUtil";

function clampOpacity(val: number): number {
  if (!Number.isFinite(val)) return 35;
  return Math.max(0, Math.min(85, Math.round(val)));
}

function normalizeDismissOption(val: string | undefined): "day" | "week" | "none" {
  if (val === "week") return "week";
  if (val === "none") return "none";
  return "day";
}

function sanitizeLinkUrl(val: string | undefined): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim().slice(0, 500);
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("./")
  ) {
    return trimmed;
  }
  return undefined;
}

function sanitizeImageUrl(val: string | undefined): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim().slice(0, 1000);
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("./")
  ) {
    return trimmed;
  }
  return undefined;
}

async function resolvePopup(ctx: QueryCtx, doc: Doc<"popups">) {
  let resolvedImageUrl = doc.imageUrl || "";
  if (doc.imageStorageId) {
    const url = await ctx.storage.getUrl(doc.imageStorageId);
    if (url) resolvedImageUrl = url;
  }
  return {
    _id: doc._id,
    title: doc.title || "",
    body: doc.body || "",
    imageStorageId: doc.imageStorageId || null,
    imageUrl: doc.imageUrl || "",
    resolvedImageUrl,
    linkUrl: doc.linkUrl || "",
    linkLabel: doc.linkLabel || "",
    overlayOpacity: clampOpacity(doc.overlayOpacity),
    dismissOption: normalizeDismissOption(doc.dismissOption),
    sortOrder: doc.sortOrder,
    isActive: doc.isActive,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const generateUploadUrl = internalMutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const listActive = internalQuery({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db
      .query("popups")
      .withIndex("by_isActive_and_sortOrder", (q) => q.eq("isActive", true))
      .order("asc")
      .take(20);
    return await Promise.all(docs.map((doc) => resolvePopup(ctx, doc)));
  },
});

export const listAll = internalQuery({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("popups").take(100);
    docs.sort((a, b) => a.sortOrder - b.sortOrder || b._creationTime - a._creationTime);
    return await Promise.all(docs.map((doc) => resolvePopup(ctx, doc)));
  },
});

export const create = internalMutation({
  args: {
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    linkUrl: v.optional(v.string()),
    linkLabel: v.optional(v.string()),
    overlayOpacity: v.number(),
    dismissOption: v.string(),
    sortOrder: v.number(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const now = new Date().toISOString();
    const id = await ctx.db.insert("popups", {
      title: args.title ? sanitizeText(args.title, 120) : undefined,
      body: args.body ? sanitizeText(args.body, 800) : undefined,
      imageStorageId: args.imageStorageId,
      imageUrl: sanitizeImageUrl(args.imageUrl),
      linkUrl: sanitizeLinkUrl(args.linkUrl),
      linkLabel: args.linkLabel ? sanitizeText(args.linkLabel, 40) : undefined,
      overlayOpacity: clampOpacity(args.overlayOpacity),
      dismissOption: normalizeDismissOption(args.dismissOption),
      sortOrder: Number.isFinite(args.sortOrder) ? Math.round(args.sortOrder) : 0,
      isActive: Boolean(args.isActive),
      createdAt: now,
      updatedAt: now,
    });
    return id;
  },
});

export const update = internalMutation({
  args: {
    id: v.id("popups"),
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    imageStorageId: v.optional(v.union(v.id("_storage"), v.null())),
    imageUrl: v.optional(v.string()),
    linkUrl: v.optional(v.string()),
    linkLabel: v.optional(v.string()),
    overlayOpacity: v.optional(v.number()),
    dismissOption: v.optional(v.string()),
    sortOrder: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("팝업을 찾을 수 없습니다.");
    }

    const patch: Partial<Doc<"popups">> = {
      updatedAt: new Date().toISOString(),
    };

    if (args.title !== undefined) patch.title = sanitizeText(args.title, 120) || undefined;
    if (args.body !== undefined) patch.body = sanitizeText(args.body, 800) || undefined;
    if (args.linkUrl !== undefined) patch.linkUrl = sanitizeLinkUrl(args.linkUrl);
    if (args.linkLabel !== undefined) patch.linkLabel = sanitizeText(args.linkLabel, 40) || undefined;
    if (args.imageUrl !== undefined) patch.imageUrl = sanitizeImageUrl(args.imageUrl);
    if (args.overlayOpacity !== undefined) patch.overlayOpacity = clampOpacity(args.overlayOpacity);
    if (args.dismissOption !== undefined) patch.dismissOption = normalizeDismissOption(args.dismissOption);
    if (args.sortOrder !== undefined && Number.isFinite(args.sortOrder)) {
      patch.sortOrder = Math.round(args.sortOrder);
    }
    if (args.isActive !== undefined) patch.isActive = Boolean(args.isActive);

    if (args.imageStorageId !== undefined) {
      const nextId = args.imageStorageId === null ? undefined : args.imageStorageId;
      if (existing.imageStorageId && existing.imageStorageId !== nextId) {
        await ctx.storage.delete(existing.imageStorageId).catch(() => {});
      }
      patch.imageStorageId = nextId;
    }

    await ctx.db.patch(args.id, patch);
  },
});

export const remove = internalMutation({
  args: {
    id: v.id("popups"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) return;
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId).catch(() => {});
    }
    await ctx.db.delete(args.id);
  },
});
