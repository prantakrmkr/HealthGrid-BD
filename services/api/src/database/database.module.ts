import { Module, Global, OnModuleInit, Inject } from '@nestjs/common';
import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';

export const DATABASE_TOKEN = Symbol('DATABASE');

export interface DatabaseSchema {
  // populated as schema matures; keep loose for Sprint 1
  [table: string]: any;
}

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_TOKEN,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new Kysely<DatabaseSchema>({
          dialect: new PostgresDialect({
            pool: new Pool({ connectionString: config.get<string>('DATABASE_URL') }),
          }),
        }),
    },
  ],
  exports: [DATABASE_TOKEN],
})
export class DatabaseModule implements OnModuleInit {
  constructor(@Inject(DATABASE_TOKEN) private db: Kysely<DatabaseSchema>) {}
  async onModuleInit() {
    await this.db.raw('select 1').execute();
  }
}
