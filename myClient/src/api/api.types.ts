export interface ApiResponse<T> {
  status: boolean;
  message: string;
  result: T;
}

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
}