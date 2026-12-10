import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Inject } from '@nestjs/common';
import { DATABASE_TOKEN, DatabaseSchema } from '../database/database.module';
import { Kysely } from 'kysely';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Note: jsonwebtoken is intentionally chosen over NestJS JwtService for Sprint 1
// so the auth module stays dependency-light on a low-RAM dev machine.
// Sprint 2 will switch to RS256 + JWKS, see docs/SECURITY.md.

interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(DATABASE_TOKEN) private db: Kysely<DatabaseSchema>,
    private config: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<TokenPair & { user: any }> {
    const user = await this.db
      .selectFrom('users' as never)
      .selectAll()
      .where('email', '=', email)
      .executeTakeFirst();
    if (!user) throw new UnauthorizedException('auth.invalid_credentials');

    const ok = await bcrypt.compare(password, (user as any).password_hash);
    if (!ok) throw new UnauthorizedException('auth.invalid_credentials');
    if ((user as any).locked_until && new Date((user as any).locked_until) > new Date()) {
      throw new UnauthorizedException('auth.account_locked');
    }

    const tokens = this.signTokens((user as any).id, (user as any).tenant_id);
    await this.db.updateTable('users' as never).set({ last_login_at: new Date() }).where('id', '=', (user as any).id).execute();
    return { ...tokens, user: { id: (user as any).id, email, full_name: (user as any).full_name } };
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    let payload: any;
    try {
      payload = jwt.verify(refreshToken, this.config.get<string>('REFRESH_TOKEN_SECRET')!);
    } catch {
      throw new UnauthorizedException('auth.token_invalid');
    }
    return this.signTokens(payload.sub, payload.tenant_id);
  }

  private signTokens(userId: string, tenantId: string): TokenPair {
    const expiresIn = 60 * 15; // 15 minutes
    const access = jwt.sign({ sub: userId, tenant_id: tenantId }, this.config.get<string>('JWT_SECRET')!, { expiresIn });
    const refresh = jwt.sign({ sub: userId, tenant_id: tenantId }, this.config.get<string>('REFRESH_TOKEN_SECRET')!, { expiresIn: '7d' });
    return { access_token: access, refresh_token: refresh, expires_in: expiresIn };
  }
}
