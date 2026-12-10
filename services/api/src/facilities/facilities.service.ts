import { Inject, Injectable } from '@nestjs/common';
import { Kysely } from 'kysely';
import { DATABASE_TOKEN, DatabaseSchema } from '../database/database.module';

@Injectable()
export class FacilitiesService {
  constructor(@Inject(DATABASE_TOKEN) private db: Kysely<DatabaseSchema>) {}

  async create(data: any) {
    return this.db
      .insertInto('facilities' as never)
      .values({
        tenant_id: '00000000-0000-0000-0000-000000000000', // replaced by tenant resolver middleware in T1 of next sprint
        ...data,
        status: 'active',
      } as never)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  list() {
    return this.db.selectFrom('facilities' as never).selectAll().execute();
  }

  findById(id: string) {
    return this.db.selectFrom('facilities' as never).selectAll().where('id', '=', id as any).executeTakeFirst();
  }
}
