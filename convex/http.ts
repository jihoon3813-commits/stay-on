import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import type { ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { timingSafeEqualStr } from "./authUtil";

const http = httpRouter();

const baseHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, DELETE, PATCH, HEAD",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
  "X-Content-Type-Options": "nosniff",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...baseHeaders, "Content-Type": "application/json" },
  });
}

function extractBearerToken(
  request: Request,
  bodyToken?: unknown,
): string | null {
  const authHeader = request.headers.get("Authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  if (typeof bodyToken === "string" && bodyToken.trim()) {
    return bodyToken.trim();
  }
  return null;
}

async function isAuthorizedAdmin(
  ctx: ActionCtx,
  request: Request,
): Promise<boolean> {
  const token = extractBearerToken(request);
  if (!token) return false;

  const configuredKey = process.env.ADMIN_API_KEY;
  if (configuredKey && timingSafeEqualStr(token, configuredKey)) {
    return true;
  }

  const user = await ctx.runQuery(internal.users.getMeBySession, {
    sessionToken: token,
  });
  return Boolean(user && user.role === "admin");
}

const handleOptions = httpAction(async () => {
  return new Response(null, {
    status: 204,
    headers: baseHeaders,
  });
});

// 1. Consultations (public create; admin-only read/update/delete)
http.route({
  path: "/submitConsultation",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();
      const userName = typeof body.userName === "string" ? body.userName.trim() : "";
      const userPhone = typeof body.userPhone === "string" ? body.userPhone.trim() : "";
      const interestBenefit =
        typeof body.interestBenefit === "string" ? body.interestBenefit.trim() : "";
      const consultTime =
        typeof body.consultTime === "string" ? body.consultTime.trim() : "";
      const planName = typeof body.planName === "string" ? body.planName.trim() : undefined;
      const date =
        typeof body.date === "string" && body.date.trim()
          ? body.date.trim()
          : new Date().toISOString();

      if (!userName || !userPhone || !interestBenefit || !consultTime) {
        return jsonResponse(
          { success: false, message: "필수 항목을 모두 입력해 주세요." },
          400,
        );
      }

      const sessionToken = extractBearerToken(request, body.sessionToken) || undefined;
      const id = await ctx.runMutation(internal.consultations.create, {
        sessionToken,
        userName,
        userPhone,
        interestBenefit,
        planName,
        consultTime,
        status: "대기중",
        date,
      });
      return jsonResponse({ success: true, id });
    } catch {
      return jsonResponse(
        { success: false, message: "상담 신청 처리 중 오류가 발생했습니다." },
        500,
      );
    }
  }),
});

http.route({
  path: "/getConsultations",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    const list = await ctx.runQuery(internal.consultations.list, {});
    return jsonResponse(list);
  }),
});

http.route({
  path: "/updateConsultationStatus",
  method: "PATCH",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    const body = await request.json();
    await ctx.runMutation(internal.consultations.updateStatus, {
      id: body.id as Id<"consultations">,
      status: String(body.status || ""),
    });
    return jsonResponse({ success: true });
  }),
});

http.route({
  path: "/deleteConsultation",
  method: "DELETE",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    const body = await request.json();
    await ctx.runMutation(internal.consultations.remove, {
      id: body.id as Id<"consultations">,
    });
    return jsonResponse({ success: true });
  }),
});

http.route({
  path: "/clearAllConsultations",
  method: "DELETE",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    await ctx.runMutation(internal.consultations.clearAll, {});
    return jsonResponse({ success: true });
  }),
});

// 2. Inquiries (public create; admin-only read/update/delete)
http.route({
  path: "/submitInquiry",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();
      const userName = typeof body.userName === "string" ? body.userName.trim() : "";
      const userPhone = typeof body.userPhone === "string" ? body.userPhone.trim() : "";
      const message = typeof body.message === "string" ? body.message.trim() : "";
      const date =
        typeof body.date === "string" && body.date.trim()
          ? body.date.trim()
          : new Date().toISOString();

      if (!userName || !userPhone || !message) {
        return jsonResponse(
          { success: false, message: "필수 항목을 모두 입력해 주세요." },
          400,
        );
      }

      const sessionToken = extractBearerToken(request, body.sessionToken) || undefined;
      const id = await ctx.runMutation(internal.inquiries.create, {
        sessionToken,
        userName,
        userPhone,
        message,
        status: "대기중",
        date,
      });
      return jsonResponse({ success: true, id });
    } catch {
      return jsonResponse(
        { success: false, message: "문의 접수 처리 중 오류가 발생했습니다." },
        500,
      );
    }
  }),
});

http.route({
  path: "/getInquiries",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    const list = await ctx.runQuery(internal.inquiries.list, {});
    return jsonResponse(list);
  }),
});

http.route({
  path: "/updateInquiryStatus",
  method: "PATCH",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    const body = await request.json();
    await ctx.runMutation(internal.inquiries.updateStatus, {
      id: body.id as Id<"inquiries">,
      status: String(body.status || ""),
    });
    return jsonResponse({ success: true });
  }),
});

http.route({
  path: "/deleteInquiry",
  method: "DELETE",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    const body = await request.json();
    await ctx.runMutation(internal.inquiries.remove, {
      id: body.id as Id<"inquiries">,
    });
    return jsonResponse({ success: true });
  }),
});

http.route({
  path: "/clearAllInquiries",
  method: "DELETE",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse(
        { success: false, message: "관리자 인증이 필요합니다." },
        401,
      );
    }
    await ctx.runMutation(internal.inquiries.clearAll, {});
    return jsonResponse({ success: true });
  }),
});

// 3. User Authentication (PBKDF2 hashed passwords + server-verified sessions)
http.route({
  path: "/register",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json();
      const result = await ctx.runMutation(internal.users.register, {
        email: String(data.email || ""),
        password: String(data.password || ""),
        name: String(data.name || ""),
        phone: String(data.phone || ""),
        zipcode: typeof data.zipcode === "string" ? data.zipcode : undefined,
        address: typeof data.address === "string" ? data.address : undefined,
        detailAddress:
          typeof data.detailAddress === "string" ? data.detailAddress : undefined,
      });
      return jsonResponse(result, result.success ? 200 : 400);
    } catch {
      return jsonResponse(
        { success: false, message: "회원가입 처리 중 오류가 발생했습니다." },
        500,
      );
    }
  }),
});

http.route({
  path: "/login",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json();
      const result = await ctx.runMutation(internal.users.login, {
        email: String(data.email || ""),
        password: String(data.password || ""),
      });
      return jsonResponse(result, result.success ? 200 : 401);
    } catch {
      return jsonResponse(
        { success: false, message: "로그인 처리 중 오류가 발생했습니다." },
        500,
      );
    }
  }),
});

http.route({
  path: "/logout",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => ({}));
      const sessionToken = extractBearerToken(request, data.sessionToken) || "";
      const result = await ctx.runMutation(internal.users.logout, {
        sessionToken,
      });
      return jsonResponse(result);
    } catch {
      return jsonResponse({ success: true });
    }
  }),
});

http.route({
  path: "/getMe",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => ({}));
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse({ success: false, user: null }, 401);
      }
      const user = await ctx.runQuery(internal.users.getMeBySession, {
        sessionToken,
      });
      if (!user) {
        return jsonResponse({ success: false, user: null }, 401);
      }
      return jsonResponse({ success: true, user });
    } catch {
      return jsonResponse({ success: false, message: "회원정보 조회 실패" }, 500);
    }
  }),
});

http.route({
  path: "/updateAdminAccount",
  method: "PATCH",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => null);
      if (!data || typeof data !== "object") {
        return jsonResponse(
          { success: false, message: "잘못된 요청 형식입니다." },
          400,
        );
      }
      const body = data as Record<string, unknown>;
      const sessionToken = extractBearerToken(request, body.sessionToken);
      if (!sessionToken) {
        return jsonResponse(
          { success: false, message: "관리자 인증이 필요합니다." },
          401,
        );
      }
      const currentPassword =
        typeof body.currentPassword === "string" ? body.currentPassword : "";
      const newUsername =
        typeof body.newUsername === "string" ? body.newUsername : undefined;
      const newPassword =
        typeof body.newPassword === "string" ? body.newPassword : undefined;

      const result = await ctx.runMutation(internal.users.updateAdminAccount, {
        sessionToken,
        currentPassword,
        newUsername,
        newPassword,
      });
      const status = result.success
        ? 200
        : "unauthorized" in result && result.unauthorized
          ? 401
          : 400;
      return jsonResponse(result, status);
    } catch {
      return jsonResponse(
        { success: false, message: "관리자 계정 수정 중 오류가 발생했습니다." },
        500,
      );
    }
  }),
});

// 4. Saved Benefits (session-authenticated)
http.route({
  path: "/getSavedBenefits",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => ({}));
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse({ success: false, items: [] }, 401);
      }
      const result = await ctx.runQuery(internal.users.listSavedBenefitsBySession, {
        sessionToken,
      });
      if (!result.ok) {
        return jsonResponse({ success: false, items: [] }, 401);
      }
      return jsonResponse({ success: true, items: result.items });
    } catch {
      return jsonResponse({ success: false, items: [] }, 500);
    }
  }),
});

http.route({
  path: "/toggleSavedBenefit",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => ({}));
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse({ success: false, items: [] }, 401);
      }
      const result = await ctx.runMutation(
        internal.users.toggleSavedBenefitBySession,
        {
          sessionToken,
          benefitIndex: Number(data.benefitIndex),
        },
      );
      if (!result.ok) {
        return jsonResponse({ success: false, items: [] }, 401);
      }
      return jsonResponse({
        success: true,
        saved: result.saved,
        items: result.items,
      });
    } catch {
      return jsonResponse({ success: false, items: [] }, 500);
    }
  }),
});

// 5. Account Deletion (Google Play Policy Requirement)
http.route({
  path: "/deleteAccount",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json();
      const result = await ctx.runMutation(internal.users.deleteAccount, {
        email: String(data.email || ""),
        password: String(data.password || ""),
      });
      return jsonResponse(result, result.success ? 200 : 400);
    } catch {
      return jsonResponse(
        { success: false, message: "회원탈퇴 처리 중 오류가 발생했습니다." },
        500,
      );
    }
  }),
});

// 6. My Membership Records (session-authenticated)
http.route({
  path: "/getMyRecords",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => ({}));
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse(
          { success: false, message: "로그인이 필요합니다.", consultations: [], inquiries: [] },
          401,
        );
      }
      const [consultations, inquiries] = await Promise.all([
        ctx.runQuery(internal.consultations.listBySession, { sessionToken }),
        ctx.runQuery(internal.inquiries.listBySession, { sessionToken }),
      ]);
      if (!consultations.ok || !inquiries.ok) {
        return jsonResponse(
          { success: false, message: "세션이 만료되었습니다.", consultations: [], inquiries: [] },
          401,
        );
      }
      return jsonResponse({
        success: true,
        consultations: consultations.items,
        inquiries: inquiries.items,
      });
    } catch {
      return jsonResponse(
        { success: false, message: "내역 조회 실패", consultations: [], inquiries: [] },
        500,
      );
    }
  }),
});

// 7. Push Tokens & Notifications (session-authenticated)
http.route({
  path: "/registerPushToken",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json();
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse({ success: false, message: "로그인이 필요합니다." }, 401);
      }
      const result = await ctx.runMutation(internal.notifications.registerPushToken, {
        sessionToken,
        token: String(data.token || ""),
        platform: String(data.platform || "android"),
      });
      return jsonResponse(result, result.success ? 200 : 401);
    } catch {
      return jsonResponse({ success: false, message: "토큰 등록 실패" }, 500);
    }
  }),
});

http.route({
  path: "/getNotifications",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => ({}));
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse({ success: false, notifications: [] }, 401);
      }
      const result = await ctx.runQuery(internal.notifications.listBySession, {
        sessionToken,
      });
      if (!result.ok) {
        return jsonResponse({ success: false, notifications: [] }, 401);
      }
      return jsonResponse({ success: true, notifications: result.items });
    } catch {
      return jsonResponse({ success: false, notifications: [] }, 500);
    }
  }),
});

http.route({
  path: "/createNotification",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json();
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse({ success: false, message: "로그인이 필요합니다." }, 401);
      }
      const result = await ctx.runMutation(internal.notifications.createForSession, {
        sessionToken,
        title: String(data.title || "스테이온 라운지 알림"),
        body: String(data.body || ""),
        type: String(data.type || "system"),
      });
      return jsonResponse(result, result.success ? 200 : 401);
    } catch {
      return jsonResponse({ success: false, message: "알림 생성 실패" }, 500);
    }
  }),
});

http.route({
  path: "/markAllNotificationsRead",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json().catch(() => ({}));
      const sessionToken = extractBearerToken(request, data.sessionToken);
      if (!sessionToken) {
        return jsonResponse({ success: false }, 401);
      }
      const result = await ctx.runMutation(
        internal.notifications.markAllAsReadBySession,
        { sessionToken },
      );
      return jsonResponse(result, result.success ? 200 : 401);
    } catch {
      return jsonResponse({ success: false }, 500);
    }
  }),
});

// 8. Popups (public active list; admin-only CRUD & upload)
http.route({
  path: "/getActivePopups",
  method: "GET",
  handler: httpAction(async (ctx) => {
    const list = await ctx.runQuery(internal.popups.listActive, {});
    return jsonResponse({ success: true, popups: list });
  }),
});

http.route({
  path: "/getPopups",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse({ success: false, message: "관리자 인증이 필요합니다." }, 401);
    }
    const list = await ctx.runQuery(internal.popups.listAll, {});
    return jsonResponse({ success: true, popups: list });
  }),
});

http.route({
  path: "/generatePopupUploadUrl",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse({ success: false, message: "관리자 인증이 필요합니다." }, 401);
    }
    const uploadUrl = await ctx.runMutation(internal.popups.generateUploadUrl, {});
    return jsonResponse({ success: true, uploadUrl });
  }),
});

http.route({
  path: "/createPopup",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse({ success: false, message: "관리자 인증이 필요합니다." }, 401);
    }
    try {
      const body = await request.json();
      const id = await ctx.runMutation(internal.popups.create, {
        title: typeof body.title === "string" ? body.title : undefined,
        body: typeof body.body === "string" ? body.body : undefined,
        imageStorageId:
          typeof body.imageStorageId === "string" && body.imageStorageId
            ? (body.imageStorageId as Id<"_storage">)
            : undefined,
        imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
        linkUrl: typeof body.linkUrl === "string" ? body.linkUrl : undefined,
        linkLabel: typeof body.linkLabel === "string" ? body.linkLabel : undefined,
        overlayOpacity: Number(body.overlayOpacity ?? 35),
        dismissOption: String(body.dismissOption || "day"),
        sortOrder: Number(body.sortOrder ?? 0),
        isActive: body.isActive !== false,
      });
      return jsonResponse({ success: true, id });
    } catch {
      return jsonResponse({ success: false, message: "팝업 등록 중 오류가 발생했습니다." }, 400);
    }
  }),
});

http.route({
  path: "/updatePopup",
  method: "PATCH",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse({ success: false, message: "관리자 인증이 필요합니다." }, 401);
    }
    try {
      const body = await request.json();
      await ctx.runMutation(internal.popups.update, {
        id: body.id as Id<"popups">,
        title: typeof body.title === "string" ? body.title : undefined,
        body: typeof body.body === "string" ? body.body : undefined,
        imageStorageId:
          body.imageStorageId === null
            ? null
            : typeof body.imageStorageId === "string" && body.imageStorageId
              ? (body.imageStorageId as Id<"_storage">)
              : undefined,
        imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
        linkUrl: typeof body.linkUrl === "string" ? body.linkUrl : undefined,
        linkLabel: typeof body.linkLabel === "string" ? body.linkLabel : undefined,
        overlayOpacity:
          body.overlayOpacity !== undefined ? Number(body.overlayOpacity) : undefined,
        dismissOption:
          body.dismissOption !== undefined ? String(body.dismissOption) : undefined,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      });
      return jsonResponse({ success: true });
    } catch {
      return jsonResponse({ success: false, message: "팝업 수정 중 오류가 발생했습니다." }, 400);
    }
  }),
});

http.route({
  path: "/deletePopup",
  method: "DELETE",
  handler: httpAction(async (ctx, request) => {
    if (!(await isAuthorizedAdmin(ctx, request))) {
      return jsonResponse({ success: false, message: "관리자 인증이 필요합니다." }, 401);
    }
    try {
      const body = await request.json();
      await ctx.runMutation(internal.popups.remove, {
        id: body.id as Id<"popups">,
      });
      return jsonResponse({ success: true });
    } catch {
      return jsonResponse({ success: false, message: "팝업 삭제 중 오류가 발생했습니다." }, 400);
    }
  }),
});

// CORS Preflight Options
const optionPaths = [
  "/submitConsultation",
  "/getConsultations",
  "/updateConsultationStatus",
  "/deleteConsultation",
  "/clearAllConsultations",
  "/submitInquiry",
  "/getInquiries",
  "/updateInquiryStatus",
  "/deleteInquiry",
  "/clearAllInquiries",
  "/register",
  "/register/",
  "/login",
  "/login/",
  "/logout",
  "/getMe",
  "/getMe/",
  "/updateAdminAccount",
  "/getSavedBenefits",
  "/toggleSavedBenefit",
  "/deleteAccount",
  "/getMyRecords",
  "/registerPushToken",
  "/getNotifications",
  "/createNotification",
  "/markAllNotificationsRead",
  "/getActivePopups",
  "/getPopups",
  "/generatePopupUploadUrl",
  "/createPopup",
  "/updatePopup",
  "/deletePopup",
];
for (const path of optionPaths) {
  http.route({ path, method: "OPTIONS", handler: handleOptions });
}

export default http;
