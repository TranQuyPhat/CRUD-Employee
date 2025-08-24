export interface Employee {
    id?: number;
    fullName: string;
    email: string;
    dateOfBirth: string;
    gender: 'MALE' | 'FEMALE';
    phoneNumber: string;
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export type CreateEmployeeDto = Omit<Employee, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateEmployeeDto = Partial<CreateEmployeeDto>;

export interface PageResponse<T> {
    content: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
}

export interface PaginationParams {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
}