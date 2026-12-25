import { internalMutation, internalQuery } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import {
  generateMemberNumber,
  generateSessionToken,
  hashPassword,
  sanitizeText,
  sha256Hex,
  verifyPassword,
} from "./authUtil";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function publicUser(user: Doc<"users">) {
  return {
    id: user._id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    zipcode: user.zipcode || "",
    address: user.address || "",
    detailAddress: user.detailAddress || "",
    memberNumber: user.memberNumber || "SL  0000  0000",
    planIndex: typeof user.planIndex === "number" ? user.planIndex : 0,
    role: user.role || "user",
    createdAt: user.createdAt,
  };
}

export async function getUserBySessionToken(
  ctx: QueryCtx | MutationCtx,
  sessionToken: string | undefined | null,
): Promise<Doc<"users"> | null> {
  if (!sessionToken || sessionToken.length < 32) return null;
  const tokenHash = await sha256Hex(sessionToken);
  const session = await ctx.db
    .query("sessions")
    .withIndex("by_tokenHash", (q) => q.eq("tokenHash", tokenHash))
    .unique();
  if (!session) return null;
  if (session.expiresAt <= Date.now()) return null;
  const user = await ctx.db.get(session.userId);
  return user ?? null;
}

export const register = internalMutation({
  args: {
    email: v.string(),
    password: v.string(),
    name: v.string(),
    phone: v.string(),
    zipcode: v.optional(v.string()),
    address: v.optional(v.string()),
    detailAddress: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const email = sanitizeText(args.email, 160).toLowerCase();
    const name = sanitizeText(args.name, 60);
    const phone = sanitizeText(args.phone, 24);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, message: "올바른 이메일 주소를 입력해 주세요." };
    }
    if (!args.password || args.password.length < 8 || args.password.length > 128) {
      return { success: false, message: "비밀번호는 8자 이상으로 입력해 주세요." };
    }
    if (!name) {
      return { success: false, message: "이름을 입력해 주세요." };
    }
    if (!/^[0-9]{8,12}$/.test(phone.replace(/[^0-9]/g, ""))) {
      return { success: false, message: "올바른 연락처를 입력해 주세요." };
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (existing) {
      return { success: false, message: "이미 가입된 이메일 주소입니다." };
    }

    const passwordHash = await hashPassword(args.password);
    const memberNumber = generateMemberNumber();
    const createdAt = new Date().toISOString();

    const userId = await ctx.db.insert("users", {
      email,
      password: passwordHash,
      name,
      phone,
      zipcode: args.zipcode ? sanitizeText(args.zipcode, 20) : undefined,
      address: args.address ? sanitizeText(args.address, 200) : undefined,
      detailAddress: args.detailAddress
        ? sanitizeText(args.detailAddress, 200)
        : undefined,
      memberNumber,
      planIndex: 0,
      role: "user",
      createdAt,
    });

    const sessionToken = generateSessionToken();
    const tokenHash = await sha256Hex(sessionToken);
    const now = Date.now();
    await ctx.db.insert("sessions", {
      userId,
      tokenHash,
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS,
    });

    const user = await ctx.db.get(userId);
    if (!user) {
      return { success: false, message: "회원가입 처리 중 오류가 발생했습니다." };
    }

    return {
      success: true,
      message: "회원가입이 완료되었습니다.",
      sessionToken,
      user: publicUser(user),
    };
  },
});

export const login = internalMutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const email = sanitizeText(args.email, 160).toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (!user || !args.password) {
      return {
        success: false,
        message: "이메일 또는 비밀번호가 올바르지 않습니다.",
      };
    }

    const check = await verifyPassword(args.password, user.password);
    if (!check.ok) {
      return {
        success: false,
        message: "이메일 또는 비밀번호가 올바르지 않습니다.",
      };
    }

    if (check.needsUpgrade) {
      const upgradedHash = await hashPassword(args.password);
      await ctx.db.patch(user._id, { password: upgradedHash });
    }

    const sessionToken = generateSessionToken();
    const tokenHash = await sha256Hex(sessionToken);
    const now = Date.now();
    await ctx.db.insert("sessions", {
      userId: user._id,
      tokenHash,
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS,
    });

    return {
      success: true,
      message: "로그인되었습니다.",
      sessionToken,
      user: publicUser(user),
    };
  },
});

export const logout = internalMutation({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.sessionToken || args.sessionToken.length < 32) {
      return { success: true };
    }
    const tokenHash = await sha256Hex(args.sessionToken);
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_tokenHash", (q) => q.eq("tokenHash", tokenHash))
      .unique();
    if (session) {
      await ctx.db.delete(session._id);
    }
    return { success: true };
  },
});

export const getMeBySession = internalQuery({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) return null;
    return publicUser(user);
  },
});

export const listSavedBenefitsBySession = internalQuery({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) return { ok: false as const, items: [] as number[] };
    const rows = await ctx.db
      .query("savedBenefits")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .take(100);
    return {
      ok: true as const,
      items: rows.map((r) => r.benefitIndex),
    };
  },
});

export const toggleSavedBenefitBySession = internalMutation({
  args: {
    sessionToken: v.string(),
    benefitIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user) return { ok: false as const, saved: false, items: [] as number[] };
    if (
      !Number.isInteger(args.benefitIndex) ||
      args.benefitIndex < 0 ||
      args.benefitIndex > 50
    ) {
      return { ok: false as const, saved: false, items: [] as number[] };
    }

    const existing = await ctx.db
      .query("savedBenefits")
      .withIndex("by_userId_and_benefitIndex", (q) =>
        q.eq("userId", user._id).eq("benefitIndex", args.benefitIndex),
      )
      .unique();

    let saved = false;
    if (existing) {
      await ctx.db.delete(existing._id);
      saved = false;
    } else {
      await ctx.db.insert("savedBenefits", {
        userId: user._id,
        benefitIndex: args.benefitIndex,
        createdAt: new Date().toISOString(),
      });
      saved = true;
    }

    const rows = await ctx.db
      .query("savedBenefits")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .take(100);
    return {
      ok: true as const,
      saved,
      items: rows.map((r) => r.benefitIndex),
    };
  },
});

export const deleteAccount = internalMutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const email = sanitizeText(args.email, 160).toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (!user || !args.password) {
      return {
        success: false,
        message: "일치하는 회원 정보를 찾을 수 없습니다.",
      };
    }

    const check = await verifyPassword(args.password, user.password);
    if (!check.ok) {
      return { success: false, message: "비밀번호가 일치하지 않습니다." };
    }

    // Remove associated sessions
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .take(100);
    for (const s of sessions) {
      await ctx.db.delete(s._id);
    }

    // Remove associated saved benefits
    const savedRows = await ctx.db
      .query("savedBenefits")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .take(100);
    for (const b of savedRows) {
      await ctx.db.delete(b._id);
    }

    // Remove associated push tokens
    const tokens = await ctx.db
      .query("pushTokens")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(100);
    for (const t of tokens) {
      await ctx.db.delete(t._id);
    }

    // Remove associated notifications
    const notifs = await ctx.db
      .query("notifications")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(200);
    for (const n of notifs) {
      await ctx.db.delete(n._id);
    }

    await ctx.db.delete(user._id);

    return {
      success: true,
      message: "회원 탈퇴 및 계정 데이터 삭제가 완료되었습니다.",
    };
  },
});

export const ensureDefaultAdmin = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existingAdmins = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .take(1);

    if (existingAdmins.length > 0) {
      return {
        created: false,
        id: existingAdmins[0]._id,
        username: existingAdmins[0].email,
      };
    }

    const existingWithAdminId = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", "admin"))
      .unique();

    if (existingWithAdminId) {
      return {
        created: false,
        conflict: true,
        id: existingWithAdminId._id,
        username: existingWithAdminId.email,
      };
    }

    const passwordHash = await hashPassword("admin1234");
    const id = await ctx.db.insert("users", {
      email: "admin",
      password: passwordHash,
      name: "시스템 관리자",
      phone: "000-0000-0000",
      memberNumber: "ADMIN",
      planIndex: 0,
      role: "admin",
      createdAt: new Date().toISOString(),
    });

    return { created: true, id, username: "admin" };
  },
});

export const updateAdminAccount = internalMutation({
  args: {
    sessionToken: v.string(),
    currentPassword: v.string(),
    newUsername: v.optional(v.string()),
    newPassword: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getUserBySessionToken(ctx, args.sessionToken);
    if (!user || user.role !== "admin") {
      return {
        success: false,
        unauthorized: true,
        message: "관리자 인증이 필요합니다.",
      };
    }

    if (!args.currentPassword) {
      return {
        success: false,
        message: "현재 비밀번호를 입력해 주세요.",
      };
    }

    const check = await verifyPassword(args.currentPassword, user.password);
    if (!check.ok) {
      return {
        success: false,
        message: "현재 비밀번호가 올바르지 않습니다.",
      };
    }

    const nextUsername =
      args.newUsername !== undefined
        ? sanitizeText(args.newUsername, 60).toLowerCase()
        : user.email;
    const isUsernameChanging = nextUsername !== user.email;
    const isPasswordChanging =
      args.newPassword !== undefined && args.newPassword.length > 0;

    if (!isUsernameChanging && !isPasswordChanging) {
      return {
        success: false,
        message: "변경할 아이디 또는 새 비밀번호를 입력해 주세요.",
      };
    }

    const patch: { email?: string; password?: string } = {};

    if (isUsernameChanging) {
      if (nextUsername.length < 3 || /\s/.test(nextUsername)) {
        return {
          success: false,
          message: "관리자 아이디는 공백 없이 3자 이상으로 입력해 주세요.",
        };
      }
      const existing = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", nextUsername))
        .unique();
      if (existing && existing._id !== user._id) {
        return {
          success: false,
          message: "이미 사용 중인 아이디입니다.",
        };
      }
      patch.email = nextUsername;
    }

    if (isPasswordChanging) {
      const nextPassword = args.newPassword!;
      if (nextPassword.length < 4 || nextPassword.length > 128) {
        return {
          success: false,
          message: "새 비밀번호는 4자 이상 128자 이하로 입력해 주세요.",
        };
      }
      patch.password = await hashPassword(nextPassword);
    }

    await ctx.db.patch(user._id, patch);

    // Keep the current session valid, revoke other old admin sessions.
    const currentHash = await sha256Hex(args.sessionToken);
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .take(100);
    for (const s of sessions) {
      if (s.tokenHash !== currentHash) {
        await ctx.db.delete(s._id);
      }
    }

    const updated = await ctx.db.get(user._id);
    return {
      success: true,
      message: "관리자 계정 정보가 변경되었습니다.",
      user: updated ? publicUser(updated) : publicUser({ ...user, ...patch }),
    };
  },
});
