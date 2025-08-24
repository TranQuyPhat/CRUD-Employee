import React, { useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Space,
  message,
  Popconfirm,
  Card,
  Typography,
  Tag,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import type { CreateEmployeeDto, Employee } from "./employee.type";
import {
  useCreateEmployee,
  useDeleteEmployee,
  useEmployees,
  useUpdateEmployee,
} from "./employee.service";
import dayjs from "dayjs";
import type { UseEmployeesParams } from "./useEmployees";

const { Title } = Typography;

const CRUDApp = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<Employee | null>(null);
  const [form] = Form.useForm();

  // State cho pagination
  const [paginationParams, setPaginationParams] = useState<UseEmployeesParams>({
    page: 0,
    size: 2,
    sortBy: "id",
    sortDir: "asc",
  });

  // Sử dụng pagination params
  const { data: employeesPage, isLoading: fetchLoading } =
    useEmployees(paginationParams);

  // Mutations
  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();
  const deleteMutation = useDeleteEmployee();

  // Extract data từ paginated response
  const employees = employeesPage?.content || [];
  const totalElements = employeesPage?.totalElements || 0;

  // Handle table changes (pagination, sorting, filtering)
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    const newParams: UseEmployeesParams = {
      page: pagination.current - 1, // Ant Design uses 1-based, Spring uses 0-based
      size: pagination.pageSize,
    };

    // Handle sorting
    if (sorter && sorter.field) {
      newParams.sortBy = sorter.field;
      newParams.sortDir = sorter.order === "descend" ? "desc" : "asc";
    } else {
      // Keep current sort if no new sort
      newParams.sortBy = paginationParams.sortBy;
      newParams.sortDir = paginationParams.sortDir;
    }

    setPaginationParams(newParams);
  };

  const columns = [
    {
      title: "#",
      dataIndex: "id",
      key: "id",
      width: 50,
      fixed: "left" as const,
      className: "text-center",
      sorter: true, // Enable server-side sorting
    },
    {
      title: "Họ và Tên",
      dataIndex: "fullName",
      key: "fullName",
      width: 150,
      fixed: "left" as const,
      ellipsis: {
        showTitle: false,
      },
      sorter: true, // Enable server-side sorting
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-500 flex-shrink-0" />
            <span className="font-medium truncate">{text}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 200,
      ellipsis: {
        showTitle: false,
      },
      sorter: true, // Enable server-side sorting
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          <div className="flex items-center gap-2">
            <MailOutlined className="text-green-500 flex-shrink-0" />
            <span className="truncate">{text}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      width: 130,
      render: (text: string) => (
        <div className="flex items-center gap-2">
          <PhoneOutlined className="text-purple-500 flex-shrink-0" />
          <span>{text}</span>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "active",
      key: "active",
      width: 120,
      // Note: Client-side filter sẽ không hoạt động với server pagination
      // Nếu muốn filter theo trạng thái, cần implement ở backend
      render: (active: boolean) => (
        <Tag color={active ? "success" : "error"}>
          {active ? "Hoạt động" : "Không hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Ngày sinh",
      dataIndex: "dateOfBirth",
      key: "dateOfBirth",
      width: 120,
      sorter: true, // Enable server-side sorting
    },
    {
      title: "Hành động",
      key: "actions",
      width: 100,
      fixed: "right" as const,
      render: (_, record: Employee) => (
        <Space size="small">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              className="bg-blue-500 hover:bg-blue-600"
            />
          </Tooltip>
          <Popconfirm
            title="Xóa người dùng"
            description="Bạn có chắc chắn muốn xóa người dùng này?"
            onConfirm={() => handleDelete(record.id!)}
            okText="Có"
            cancelText="Không"
          >
            <Tooltip title="Xóa">
              <Button danger size="small" icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (user: Employee) => {
    setEditingUser(user);
    form.setFieldsValue({
      ...user,
      dateOfBirth: dayjs(user.dateOfBirth),
    });
    setIsModalVisible(true);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        message.success("Xóa người dùng thành công!");
        // Refresh data sau khi xóa thành công
      },
      onError: () => {
        message.error("Có lỗi xảy ra khi xóa người dùng!");
      },
    });
  };

  const handleSubmit = async (values: any) => {
    const employeeData: CreateEmployeeDto = {
      ...values,
      dateOfBirth: values.dateOfBirth.format("YYYY-MM-DD"),
    };

    try {
      if (editingUser) {
        await updateMutation.mutateAsync(
          { id: editingUser.id!, employee: employeeData },
          {
            onSuccess: () => {
              message.success("Cập nhật người dùng thành công!");
              setIsModalVisible(false);
              setEditingUser(null);
              form.resetFields();
            },
          }
        );
      } else {
        await createMutation.mutateAsync(employeeData, {
          onSuccess: () => {
            message.success("Thêm người dùng thành công!");
            setIsModalVisible(false);
            form.resetFields();
          },
        });
      }
    } catch (error) {
      console.error("Error:", error);
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setIsModalVisible(false);
    setEditingUser(null);
  };

  if (fetchLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Card className="mb-6 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <Title level={2} className="mb-2">
                <UserOutlined className="mr-3 text-blue-500" />
                Quản Lý Người Dùng
              </Title>
              <p className="text-gray-600 m-0">
                Hệ thống quản lý thông tin nhân viên
              </p>
            </div>
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              className="bg-blue-500 hover:bg-blue-600"
            >
              Thêm Người Dùng
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="shadow-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">
                {totalElements}
              </div>
              <div className="text-gray-600">Tổng số người dùng</div>
            </div>
          </Card>
          <Card className="shadow-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">
                {employees.filter((u) => u.active).length}
              </div>
              <div className="text-gray-600">
                Đang hoạt động (trang hiện tại)
              </div>
            </div>
          </Card>
          <Card className="shadow-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">
                {employeesPage?.totalPages || 0}
              </div>
              <div className="text-gray-600">Tổng số trang</div>
            </div>
          </Card>
          <Card className="shadow-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-500">
                {employees.length}
              </div>
              <div className="text-gray-600">Người dùng trang này</div>
            </div>
          </Card>
        </div>

        <Card className="shadow-sm">
          <Table
            columns={columns}
            dataSource={employees}
            rowKey="id"
            loading={fetchLoading}
            onChange={handleTableChange}
            pagination={{
              current: (paginationParams.page || 0) + 1, // Convert to 1-based
              pageSize: paginationParams.size || 10,
              total: totalElements,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} của ${total} người dùng`,
              pageSizeOptions: ["5", "10", "20", "50"],
              responsive: true,
            }}
            className="w-full"
            scroll={{
              x: 1200,
              y: 600,
            }}
          />
        </Card>

        <Modal
          title={
            <div className="flex items-center gap-2">
              <UserOutlined className="text-blue-500" />
              {editingUser ? "Chỉnh Sửa Người Dùng" : "Thêm Người Dùng Mới"}
            </div>
          }
          destroyOnClose={true}
          open={isModalVisible}
          onCancel={handleCancel}
          footer={null}
          width={600}
          className="top-8"
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            className="mt-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Form.Item
                name="fullName"
                label="Họ và Tên"
                rules={[{ required: true, message: "Vui lòng nhập họ tên!" }]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="Nhập họ và tên"
                  className="rounded-md"
                />
              </Form.Item>

              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: "Vui lòng nhập email!" },
                  { type: "email", message: "Email không hợp lệ!" },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Nhập email"
                  className="rounded-md"
                />
              </Form.Item>

              <Form.Item
                name="phoneNumber"
                label="Số điện thoại"
                rules={[
                  { required: true, message: "Vui lòng nhập số điện thoại!" },
                ]}
              >
                <Input
                  prefix={<PhoneOutlined />}
                  placeholder="Nhập số điện thoại"
                  className="rounded-md"
                />
              </Form.Item>

              <Form.Item
                name="gender"
                label="Giới tính"
                rules={[
                  { required: true, message: "Vui lòng chọn giới tính!" },
                ]}
              >
                <Select placeholder="Chọn giới tính">
                  <Select.Option value="MALE">Nam</Select.Option>
                  <Select.Option value="FEMALE">Nữ</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="active"
                label="Trạng thái"
                rules={[
                  { required: true, message: "Vui lòng chọn trạng thái!" },
                ]}
              >
                <Select placeholder="Chọn trạng thái">
                  <Select.Option value={true}>Hoạt động</Select.Option>
                  <Select.Option value={false}>Không hoạt động</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="dateOfBirth"
                label="Ngày sinh"
                rules={[
                  { required: true, message: "Vui lòng chọn ngày sinh!" },
                ]}
              >
                <DatePicker
                  className="w-full"
                  format="YYYY-MM-DD"
                  getPopupContainer={(trigger) =>
                    trigger.parentElement || document.body
                  }
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Mật khẩu"
                rules={[
                  {
                    required: !editingUser,
                    message: "Vui lòng nhập mật khẩu!",
                  },
                ]}
              >
                <Input.Password placeholder="Nhập mật khẩu" />
              </Form.Item>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
              <Button onClick={handleCancel}>Hủy</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
                className="bg-blue-500 hover:bg-blue-600"
              >
                {editingUser ? "Cập Nhật" : "Thêm Mới"}
              </Button>
            </div>
          </Form>
        </Modal>
      </div>
    </div>
  );
};

export default CRUDApp;
