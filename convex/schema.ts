import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    password: v.string(),
    name: v.string(),
    phone: v.string(),
    zipcode: v.optional(v.string()),
    address: v.optional(v.string()),
    detailAddress: v.optional(v.string()),
    memberNumber: v.optional(v.string()),
    planIndex: v.optional(v.number()), // 0: Basic Life, 1: Family Life, 2: Premium Life
    role: v.optional(v.string()), // 'user' | 'admin'
    createdAt: v.string(),
  })
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  sessions: defineTable({
    userId: v.id("users"),
    tokenHash: v.string(),
    createdAt: v.number(),
    expiresAt: v.number(),
  })
    .index("by_tokenHash", ["tokenHash"])
    .index("by_userId", ["userId"]),

  savedBenefits: defineTable({
    userId: v.id("users"),
    benefitIndex: v.number(),
    createdAt: v.string(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_and_benefitIndex", ["userId", "benefitIndex"]),

  consultations: defineTable({
    userId: v.optional(v.id("users")),
    userName: v.string(),
    userPhone: v.string(),
    interestBenefit: v.string(),
    planName: v.optional(v.string()),
    consultTime: v.string(),
    status: v.optional(v.string()), // '대기중', '상담진행중', etc.
    date: v.string(),
  })
    .index("by_userId", ["userId"])
    .index("by_userPhone", ["userPhone"]),

  inquiries: defineTable({
    userId: v.optional(v.id("users")),
    userName: v.string(),
    userPhone: v.string(),
    message: v.string(),
    status: v.optional(v.string()), // '대기중', '처리중', '답변완료', '접수취소'
    date: v.string(),
  })
    .index("by_userId", ["userId"])
    .index("by_userPhone", ["userPhone"]),

  pushTokens: defineTable({
    email: v.string(),
    token: v.string(),
    platform: v.string(), // 'android' | 'ios' | 'web'
    updatedAt: v.string(),
  })
    .index("by_token", ["token"])
    .index("by_email", ["email"]),

  notifications: defineTable({
    email: v.string(),
    title: v.string(),
    body: v.string(),
    type: v.string(), // 'consultation' | 'inquiry' | 'promo' | 'system'
    isRead: v.boolean(),
    createdAt: v.string(),
  }).index("by_email", ["email"]),

  popups: defineTable({
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    linkUrl: v.optional(v.string()),
    linkLabel: v.optional(v.string()),
    overlayOpacity: v.number(), // 0 ~ 85 (%)
    dismissOption: v.string(), // 'day' | 'week' | 'none'
    sortOrder: v.number(),
    isActive: v.boolean(),
    createdAt: v.string(),
    updatedAt: v.string(),
  }).index("by_isActive_and_sortOrder", ["isActive", "sortOrder"]),
});
