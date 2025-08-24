import { useQuery } from "@tanstack/react-query";
import { employeeApi } from "./employee.service";

export interface UseEmployeesParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export const useEmployees = (params: UseEmployeesParams = {}) => {
  return useQuery({
    queryKey: ["employees", params],
    queryFn: () => employeeApi.getAll(params),
    keepPreviousData: true,
  });
};
