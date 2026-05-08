import bcrypt from 'bcryptjs';
import { AuthResponse, RegisterRequest, UserTag, isUserTag } from '@zhiwo/shared';
import { prisma } from '../prisma';
import { AppError } from '../utils/http';
import { mapUser } from './mapper';
import { signToken } from '../middleware/auth';

function normalizeUserTag(value: UserTag | undefined): UserTag {
  return value && isUserTag(value) ? value : 'OTHER';
}

export async function register(input: RegisterRequest): Promise<AuthResponse> {
  if (input.password.length < 8) {
    throw new AppError(400, 'WEAK_PASSWORD', '密码至少需要8位');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  try {
    const user = await prisma.user.create({
      data: {
        nickname: input.nickname.trim(),
        passwordHash,
        userTag: normalizeUserTag(input.userTag),
        timezone: input.timezone ?? 'Asia/Shanghai',
        habitProfile: {
          create: {}
        }
      }
    });
    return { user: mapUser(user), token: signToken(user.userId) };
  } catch (error) {
    throw new AppError(409, 'NICKNAME_EXISTS', '昵称已被注册', { cause: String(error) });
  }
}

export async function login(nickname: string, password: string): Promise<AuthResponse> {
  const user = await prisma.user.findUnique({ where: { nickname } });
  if (!user?.passwordHash) {
    throw new AppError(401, 'INVALID_CREDENTIALS', '昵称或密码错误');
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, 'INVALID_CREDENTIALS', '昵称或密码错误');
  }
  return { user: mapUser(user), token: signToken(user.userId) };
}
