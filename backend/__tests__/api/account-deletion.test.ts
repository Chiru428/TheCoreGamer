/**
 * DELETE /api/user/account — what gets removed or scrubbed.
 */
const mockFindUnique = jest.fn();
const mockUpdate = jest.fn();
const mockCommentUpdate = jest.fn();
const mockLogCreate = jest.fn();
const deletes = {
  bookmark: jest.fn(),
  readingList: jest.fn(),
  pushSubscription: jest.fn(),
  userDevice: jest.fn(),
  recentlyViewed: jest.fn(),
};
jest.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: (operations: unknown[]) => Promise.all(operations),
    user: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
    bookmark: { deleteMany: (...args: unknown[]) => deletes.bookmark(...args) },
    readingList: { deleteMany: (...args: unknown[]) => deletes.readingList(...args) },
    pushSubscription: { deleteMany: (...args: unknown[]) => deletes.pushSubscription(...args) },
    userDevice: { deleteMany: (...args: unknown[]) => deletes.userDevice(...args) },
    recentlyViewed: { deleteMany: (...args: unknown[]) => deletes.recentlyViewed(...args) },
    comment: { updateMany: (...args: unknown[]) => mockCommentUpdate(...args) },
    moderationLog: { create: (...args: unknown[]) => mockLogCreate(...args) },
  },
}));

const mockCompare = jest.fn();
jest.mock("bcrypt", () => ({ compare: (...args: unknown[]) => mockCompare(...args) }));
jest.mock("@/middleware/requireRole", () => ({
  requireAuth: () => Promise.resolve({ session: { user: { id: "user-1" } }, error: null }),
}));
jest.mock("@/middleware/csrfProtection", () => ({
  csrfProtection: jest.fn().mockReturnValue(null),
}));
jest.mock("@/lib/sentry", () => ({ captureError: jest.fn() }));
jest.mock("@/lib/resend", () => ({
  sendAccountDeletedEmail: jest.fn().mockResolvedValue(undefined),
}));

import { DELETE } from "@/app/api/user/account/route";

const makeRequest = () =>
  new Request("http://localhost/api/user/account", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: "Password123" }),
  });

describe("DELETE /api/user/account", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindUnique.mockResolvedValue({ email: "test@example.com", displayName: "Test", passwordHash: "hash" });
  });

  it("removes personal activity, sign-in history and recently viewed", async () => {
    mockCompare.mockResolvedValue(true);

    const res = await DELETE(makeRequest());

    expect(res.status).toBe(200);
    for (const deleteMany of Object.values(deletes)) {
      expect(deleteMany).toHaveBeenCalledWith({ where: { userId: "user-1" } });
    }
  });

  it("unlinks social sign-in, clears two-factor data and bumps the session version", async () => {
    mockCompare.mockResolvedValue(true);

    await DELETE(makeRequest());

    expect(mockUpdate.mock.calls[0][0].data).toMatchObject({
      email: null,
      passwordHash: null,
      oauthProvider: null,
      oauthId: null,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorBackupCodes: [],
      passwordResetToken: null,
      emailVerificationToken: null,
      sessionVersion: { increment: 1 },
    });
  });

  it("changes nothing when the password is wrong", async () => {
    mockCompare.mockResolvedValue(false);

    const res = await DELETE(makeRequest());

    expect(res.status).toBe(401);
    expect(mockUpdate).not.toHaveBeenCalled();
    for (const deleteMany of Object.values(deletes)) {
      expect(deleteMany).not.toHaveBeenCalled();
    }
  });
});
