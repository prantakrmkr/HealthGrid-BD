import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { z } from 'zod';

const assignSchema = z.object({
  role_code: z.string(),
  scope_type: z.enum(['tenant', 'facility', 'department']),
  scope_id: z.string().uuid().nullable(),
});

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list() {
    return this.users.list();
  }

  @Post(':id/roles')
  assignRole(@Param('id') id: string, @Body() body: unknown) {
    const parsed = assignSchema.parse(body);
    return this.users.assignRole(id, parsed);
  }
}
