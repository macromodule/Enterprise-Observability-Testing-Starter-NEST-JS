import { ApiProperty } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ example: 1, description: 'Current active page number' })
  page: number;

  @ApiProperty({ example: 10, description: 'Items requested per page' })
  limit: number;

  @ApiProperty({
    example: 42,
    description: 'Total number of items matching filter',
  })
  totalItems: number;

  @ApiProperty({ example: 5, description: 'Total calculated pages' })
  totalPages: number;

  @ApiProperty({
    example: true,
    description: 'Whether a subsequent page exists',
  })
  hasNextPage: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether an earlier page exists',
  })
  hasPreviousPage: boolean;
}

export class PaginatedResponseDto<T> {
  @ApiProperty({
    isArray: true,
    description: 'List of records for current page',
  })
  data: T[];

  @ApiProperty({
    type: () => PaginationMetaDto,
    description: 'Pagination metadata',
  })
  meta: PaginationMetaDto;
}
