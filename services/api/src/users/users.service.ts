import { Inject, Injectable } from '@nestjs/common';
import { Kysely } from 'kysely';
import { DATABASE_TOKEN, DatabaseSchema } from '../database/database.module';

@Injectable()
export class UsersService {
  constructor(@Inject(DATABASE_TOKEN) private db: Kysely<DatabaseSchema>) {}

  list() {
    return this.db.selectFrom('users' as never).select(['id', 'email', 'full_name', 'status']).execute();
  }

  async assignRole(userId: string, assignment: { role_code: string; scope_type: string; scope_id: string | null }) {
    // Sprint 1 stub: real RBAC logic + audit log added in the next commit.
    return { user_id: userId, ...assignment, status: 'assigned' };
  }
}
