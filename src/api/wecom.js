import request from "@/utils/request";

// 获取access_token
export function gettoken() {
  return request({
    url: "/gettoken",
    method: "get",
    params: {
      corpid: "ww3154f4a3d307212a",
      corpsecret: "tSWsZ33Zf3IK8cE9GhQw2FfB774-hYrPpanRcyy8laM",
    },
  });
}

// 查询预定信息（会议室）
export function getBookingInfo(access_token) {
  return request({
    url: "/oa/meetingroom/get_booking_info",
    method: "post",
    params: {
      access_token,
    },
    data: {
      meetingroom_id: 1,
      // start_time: 1724169600, // 2024-08-21 00:00:00 测试数据
      // end_time: 1724255999, // 2024-08-21 23:59:59
    },
  });
}

// 根据预定ID查询预定详情（会议室）
export function getBookingInfoByBookingId(booking_id, access_token) {
  return request({
    url: "/oa/meetingroom/bookinfo/get",
    method: "post",
    params: {
      access_token,
    },
    data: {
      meetingroom_id: 1, // 会议室id
      booking_id, // 预定id
    },
  });
}

// 查询的预定信息（机房）
export function getBookingInfo_engine_room(access_token) {
  return request({
    url: "/oa/meetingroom/get_booking_info",
    method: "post",
    params: {
      access_token,
    },
    data: {
      meetingroom_id: 3,
      // start_time: 1724169600, // 2024-08-21 00:00:00 测试数据
      // end_time: 1724255999, // 2024-08-21 23:59:59
    },
  });
}

// 根据预定ID查询预定详情（机房）
export function getBookingInfoByBookingId_engine_room(
  booking_id,
  access_token
) {
  return request({
    url: "/oa/meetingroom/bookinfo/get",
    method: "post",
    params: {
      access_token,
    },
    data: {
      meetingroom_id: 3, // 会议室id
      booking_id, // 预定id
    },
  });
}

// 根据用户id查询用户详细信息
export function getUserInfoByUserId(userid, access_token) {
  return request({
    url: "/user/get",
    method: "get",
    params: {
      access_token,
      userid,
    },
  });
}

// 查询满足条件的会议室
export function getMeetingroomList(access_token) {
  return request({
    url: "/oa/meetingroom/list",
    method: "post",
    params: {
      access_token,
    },
  });
}

// 获取部门成员
export function getSimpleListByDepartmentId(access_token) {
  return request({
    url: "/user/simplelist",
    method: "post",
    params: {
      access_token,
      department_id: 0,
    },
  });
}

// 获取部门成员详情
export function getUserListByDepartmentId(department_id, access_token) {
  return request({
    url: "/user/list",
    method: "get",
    params: {
      access_token,
      department_id,
    },
  });
}

// 获取部门列表
export function getDepartmentList(access_token) {
  return request({
    url: "/department/list",
    method: "get",
    params: {
      access_token,
    },
  });
}

// 获取单个部门详情
export function getDepartmentInfoById(id, access_token) {
  return request({
    url: "/department/get",
    method: "get",
    params: {
      access_token,
      id,
    },
  });
}

// 获取企业微信接口ip段
export function get_api_domain_ip(access_token) {
  return request({
    url: "/get_api_domain_ip",
    method: "get",
    params: {
      access_token,
    },
  });
}

// 取消预定会议室
export function cancelBook(booking_id, cancel_date, access_token) {
  return request({
    url: "/oa/meetingroom/cancel_book",
    method: "post",
    params: {
      access_token,
    },
    data: {
      booking_id,
      keep_schedule: 1,
      cancel_date,
    },
  });
}

// 企业微信发送消息
export function messageSend(access_token, touser) {
  return request({
    url: "/message/send",
    method: "post",
    params: {
      access_token,
    },
    data: {
      touser,
      msgtype: "textcard",
      agentid: 1000029,
      textcard: {
        title: "珠穆朗玛 中医科",
        description: "您已到号，请到1601会议室就诊",
        url: "http://work.weixin.qq.com",
        enable_duplicate_check: 1,
        duplicate_check_interval: 14400,
        btntxt: " ",
      },
    },
  });
}
