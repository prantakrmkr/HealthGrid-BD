import { Controller, Get, Post, Body, Param, NotFoundException, ConflictException } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { z } from 'zod';

const createSchema = z.object({
  code: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(255),
  name_bn: z.string().optional(),
});

@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenants: TenantsService) {}

  @Post()
  async create(@Body() body: unknown) {
    const parsed = createSchema.parse(body);
    try {
      return await this.tenants.create(parsed);
    } catch (e: any) {
      if (e?.message?.includes('duplicate')) throw new ConflictException('tenants.duplicate_code');
      throw e;
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const t = await this.tenants.findById(id);
    if (!t) throw new NotFoundException('tenants.not_found');
    return t;
  }
}
