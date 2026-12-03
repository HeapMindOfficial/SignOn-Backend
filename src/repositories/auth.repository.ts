import { LOCKOUT_DURATION_MS, MAX_FAILED_LOGIN_ATTEMPTS } from '../constants/auth.constants.js';
import { UserModel, type UserDocument } from '../models/user.model.js';
import type { CreateUserDTO } from '../types/auth.types.js';

export async function findUserByEmail(email: string) {
  return UserModel.findOne({ email: email.toLowerCase() });
}

export async function findUserById(id: string) {
  return UserModel.findById(id);
}

export async function findUserByUsername(username: string) {
  return UserModel.findOne({ username: username.toLowerCase() });
}

export async function findUserByIdentifier(identifier: string) {
  const normalized = identifier.toLowerCase();
  return UserModel.findOne({
    $or: [{ email: normalized }, { username: normalized }],
  }).select('+passwordHash');
}

export async function createUser(data: CreateUserDTO) {
  const user = new UserModel(data);
  await user.save();
  return user;
}

export async function recordFailedLogin(userId: string): Promise<void> {
  const nextAttempts = {
    $add: [
      {
        $ifNull: ['$failedLoginAttempts', 0],
      },
      1,
    ],
  };

  const shouldLock = {
    $gte: [nextAttempts, MAX_FAILED_LOGIN_ATTEMPTS],
  };

  await UserModel.updateOne(
    {
      _id: userId,
      lockedUntil: {
        $not: {
          $gt: new Date(),
        },
      },
    },
    [
      {
        $set: {
          failedLoginAttempts: {
            $cond: [shouldLock, 0, nextAttempts],
          },
          lockedUntil: {
            $cond: [
              shouldLock,
              {
                $add: ['$$NOW', LOCKOUT_DURATION_MS],
              },
              '$lockedUntil',
            ],
          },
        },
      },
    ],
    {
      updatePipeline: true,
    },
  );
}

export async function recordSuccessfulLogin(userId: string): Promise<boolean> {
  const now = new Date();
  const user = await UserModel.findOneAndUpdate(
    {
      _id: userId,
      lockedUntil: { $not: { $gt: now } },
    },
    {
      $set: { failedLoginAttempts: 0, lastLoginAt: now },
      $unset: { lockedUntil: '' },
    },
  );

  return user !== null;
}

export async function updateUserById(
  userId: string,
  data: Partial<Pick<UserDocument, 'name' | 'givenName' | 'familyName' | 'picture' | 'status'>>,
) {
  return UserModel.findByIdAndUpdate(userId, data, { new: true, runValidators: true });
}
