import {
  SetMetadata,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { User } from 'src/users/entities/user.entity';

// Define request with user property
interface RequestWithUser extends Request {
  user: User;
}

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): User => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
  },
);

export const CHECK_POLICIES_KEY = 'check_policies';
export const CheckPolicies = (...handlers: any[]) =>
  SetMetadata(CHECK_POLICIES_KEY, handlers);
