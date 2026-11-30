export interface ApiSuccess<T> { success: true; data: T; message?: string; }
export interface ApiError { success: false; message: string; }
export interface PaginationMeta { page: number; limit: number; total: number; totalPages: number; }
