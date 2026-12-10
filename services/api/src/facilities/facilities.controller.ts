import { Controller, Get, Post, Body, Patch, Param, NotFoundException, ConflictException } from '@nestjs/common';
import { FacilitiesService } from './facilities.service';
import { z } from 'zod';

const createSchema = z.object({
  code: z.string().min(1).max(64),
  name: z.string().min(1).max(255),
  name_bn: z.string().optional(),
  type: z.enum(['UHC', 'DH', 'MCH', 'clinic', 'diagnostic']),
  address: z.record(z.any()).optional(),
  phone: z.string().optional(),
});

@Controller('facilities')
export class FacilitiesController {
  constructor(private readonly facilities: FacilitiesService) {}

  @Post()
  create(@Body() body: unknown) {
    const parsed = createSchema.parse(body);
    try {
      return this.facilities.create(parsed);
    } catch (e: any) {
      if (e?.message?.includes('duplicate')) throw new ConflictException('facilities.duplicate_code');
      throw e;
    }
  }

  @Get()
  list() {
    return this.facilities.list();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const f = await this.facilities.findById(id);
    if (!f) throw new NotFoundException('facilities.not_found');
    return f;
  }
}
