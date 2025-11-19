export class PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;

  constructor(items: T[], total: number, page: number, limit: number) {
    this.items = items;
    this.total = total;
    this.page = page;
    this.limit = limit;
  }

  static create<T>(
    items: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedResult<T> {
    const result = new PaginatedResult<T>(items, total, page, limit);
    return result;
  }
}
