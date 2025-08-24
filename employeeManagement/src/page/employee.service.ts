import axios from "axios";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiResponse, CreateEmployeeDto, Employee, PageResponse, PaginationParams, UpdateEmployeeDto } from "./employee.type";

const API_URL = "http://localhost:8080/api";

export const employeeApi = {
    getAll: async (params: PaginationParams = {}): Promise<PageResponse<Employee>> => {
        const { page = 0, size = 10, sortBy = 'id', sortDir = 'asc' } = params;
        const res = await axios.get<ApiResponse<PageResponse<Employee>>>(
            `${API_URL}/employees`,
            {
                params: { page, size, sortBy, sortDir }
            }
        );
        return res.data.data;
    },

    getById: async (id: number): Promise<Employee> => {
        const res = await axios.get(`${API_URL}/employees/${id}`);
        return res.data;
    },

    create: async (employee: CreateEmployeeDto): Promise<Employee> => {
        try {
            const res = await axios.post(`${API_URL}/employees`, employee);
            return res.data;
        } catch (error: any) {
            console.log('Error response:', error.response?.data);
            throw error;
        }
    },

    update: async (id: number, employee: UpdateEmployeeDto): Promise<Employee> => {
        const res = await axios.put(`${API_URL}/employees/${id}`, employee);
        return res.data;
    },

    delete: async (id: number): Promise<void> => {
        await axios.delete(`${API_URL}/employees/${id}`);
    }
};

export const useEmployees = () => {
    return useQuery({
        queryKey: ['employees'],
        queryFn: employeeApi.getAll
    });
};

export const useEmployee = (id: number) => {
    return useQuery({
        queryKey: ['employee', id],
        queryFn: () => employeeApi.getById(id),
        enabled: !!id
    });
};

export const useCreateEmployee = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (newEmployee: CreateEmployeeDto) => employeeApi.create(newEmployee),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employees'] });
        }
    });
};

export const useUpdateEmployee = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, employee }: { id: number; employee: UpdateEmployeeDto }) =>
            employeeApi.update(id, employee),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employees'] });
        }
    });
};

export const useDeleteEmployee = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => employeeApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employees'] });
        }
    });
};