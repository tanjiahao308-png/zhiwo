import { UserTag } from '@zhiwo/shared';

declare global {
  namespace Express {
    interface AuthUser {
      userId: string;
      nickname: string;
      userTag: UserTag;
      timezone: string;
    }

    interface Request {
      user?: AuthUser;
      requestId?: string;
    }
  }
}

export {};
