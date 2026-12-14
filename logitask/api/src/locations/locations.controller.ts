import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '../common/decorators';
import { LocationsService } from './locations.service';

@Public()
@Controller('locations')
export class LocationsController {
  constructor(private readonly locations: LocationsService) {}

  @Get()
  search(@Query('q') q = '', @Query('limit') limit = '10') {
    return this.locations.search(String(q).slice(0, 60), Math.min(30, Math.max(1, parseInt(limit, 10) || 10)));
  }

  /** /locations/by-ids?ids=a,b */
  @Get('by-ids')
  byIds(@Query('ids') ids = '') {
    return this.locations.byIds(String(ids).split(',').filter(Boolean).slice(0, 10));
  }

  @Get('tree')
  tree() {
    return this.locations.tree();
  }
}
