import request from "@/utils/request";

// 对应 Python 后端路由的前缀
const BaseUrl = "/api";

/**
 * 提交预约
 * 对应后端: POST /api/appointments
 * @param {Object} data - 包含 { userId, userName, departmentName, bookTime }
 */
export function createAppointment(data) {
  return request({
    url: "/appointments",
    method: "post",
    baseURL: BaseUrl,
    // FastAPI 默认接收 JSON，不需要特殊 Headers，data 会自动转为 JSON
    data: data,
  });
}

/**
 * 获取预约列表 (医生端)
 * 对应后端: GET /api/appointments
 */
export function getAppointmentList() {
  return request({
    url: "/appointments",
    method: "get",
    baseURL: BaseUrl,
  });
}
