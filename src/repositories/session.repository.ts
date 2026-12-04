import type { HydratedDocument } from 'mongoose';

import { SessionModel, type SessionDocument } from '../models/session.model.js';
import type { CreateSessionDTO } from '../types/session.types.js';

export async function createSession(data: CreateSessionDTO) {
  return SessionModel.create(data);
}

export async function findActiveSessionByRefreshTokenHash(refreshTokenHash: string) {
  return SessionModel.findOne({
    refreshTokenHash,
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  });
}

export async function revokeSession(session: HydratedDocument<SessionDocument>): Promise<boolean> {
  const now = new Date();
  const result = (await session.updateOne({ $set: { revokedAt: now } }).where({
    revokedAt: { $exists: false },
    expiresAt: { $gt: now },
  })) as { modifiedCount: number };
  return result.modifiedCount > 0;
}
