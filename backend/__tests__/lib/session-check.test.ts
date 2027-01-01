/**
 * Which session tokens are still accepted, and that a removed device stays removed.
 */
const mockUser = jest.fn();
const mockDevice = jest.fn();
const mockUpdateMany = jest.fn().mockResolvedValue({ count: 1 });
const mockDeleteMany = jest.fn().mockResolvedValue({ count: 1 });
const mockUpsert = jest.fn();
jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: (...args: unknown[]) => mockUser(...args) },
    userDevice: {
      findUnique: (...args: unknown[]) => mockDevice(...args),
      updateMany: (...args: unknown[]) => mockUpdateMany(...args),
      deleteMany: (...args: unknown[]) => mockDeleteMany(...args),
      upsert: (...args: unknown[]) => mockUpsert(...args),
      findFirst: jest.fn().mockResolvedValue(null),
    },
  },
}));

import { isSessionLive, clearSessionCache } from "@/lib/sessionCheck";
import { recordLoginDevice } from "@/lib/devices";

const device = { userId: "user-1", revokedAt: null, lastSeenAt: new Date() };
const token = { id: "user-1", sv: 2, did: "device-1" };

describe("isSessionLive", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearSessionCache();
    mockUser.mockResolvedValue({ sessionVersion: 2 });
    mockDevice.mockResolvedValue(device);
  });

  it("accepts a current session", async () => {
    expect(await isSessionLive(token)).toBe(true);
  });

  it("rejects it after the session version moves on", async () => {
    mockUser.mockResolvedValue({ sessionVersion: 3 });
    expect(await isSessionLive(token)).toBe(false);
  });

  it("rejects a removed, missing or someone else's device", async () => {
    for (const found of [{ ...device, revokedAt: new Date() }, null, { ...device, userId: "user-2" }]) {
      clearSessionCache();
      mockDevice.mockResolvedValue(found);
      expect(await isSessionLive(token)).toBe(false);
    }
  });

  it("keeps an older token only while the account has never ended a session", async () => {
    mockUser.mockResolvedValue({ sessionVersion: 0 });
    expect(await isSessionLive({ id: "user-1" })).toBe(true);

    clearSessionCache();
    mockUser.mockResolvedValue({ sessionVersion: 1 });
    expect(await isSessionLive({ id: "user-1" })).toBe(false);
  });

  it("refreshes a device that has not been seen for a while", async () => {
    mockDevice.mockResolvedValue({ ...device, lastSeenAt: new Date(Date.now() - 2 * 60 * 60 * 1000) });
    await isSessionLive(token);
    expect(mockUpdateMany).toHaveBeenCalled();
  });
});

describe("recordLoginDevice after a device was removed", () => {
  it("replaces the record, so the old session's device ID no longer exists", async () => {
    jest.clearAllMocks();
    mockDevice.mockResolvedValue({ id: "device-1", revokedAt: new Date(), ipAddress: "203.0.113.0/24", location: "India" });
    mockUpsert.mockResolvedValue({ id: "device-2" });

    await recordLoginDevice(
      "user-1",
      new Request("http://localhost", {
        headers: { "user-agent": "Test", "x-forwarded-for": "203.0.113.5", "x-vercel-ip-country": "IN" },
      })
    );

    expect(mockDeleteMany).toHaveBeenCalledWith({ where: { id: "device-1" } });
  });
});
