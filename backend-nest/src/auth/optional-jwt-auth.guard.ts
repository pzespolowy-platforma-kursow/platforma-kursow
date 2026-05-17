import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
    handleRequest(err: any, user: any) {
        // Never throw — if token is missing or invalid, simply return null
        return user ?? null;
    }

    canActivate(context: ExecutionContext) {
        return super.canActivate(context);
    }
}
