import { Inject, Injectable } from '@nestjs/common';
import { Kysely } from 'kysely';
import { DATABASE_TOKEN, DatabaseSchema } from '../database/database.module';

@Injectable()
export class TenantsService {
  constructor(@Inject(DATABASE_TOKEN) private db: Kysely<DatabaseSchema>) {}

  async create(data: { code: string; name: string; name_bn?: string }) {
    return this.db
      .insertInto('tenants' as never)
      .values({
        code: data.code,
        name: data.name,
        name_bn: data.name_bn ?? null,
        status: 'active',
      } as never)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async findById(id: string) {
    return this.db.selectFrom('tenants' as never).selectAll().where('id', '=', id as any).executeTakeFirst();
  }
}
