<template>
  <el-config-provider :locale="zhCn">
    <div class="app-container">

      <!-- 内容区域 -->
      <div class="content-body">

        <!-- ================== 医生叫号视图 ================== -->
        <div class="view-section animate-fade">
          <div class="header-status">
            <h3>待诊队列 ({{ appointmentList.length }})</h3>
            <el-tag type="info" effect="plain">{{ todayDateDisplay }}</el-tag>
          </div>

          <el-empty 
            v-if="appointmentList.length === 0" 
            description="当前无待诊患者" 
            :image-size="100"
          />

          <div class="appointment-list">
            <div 
              v-for="(item, index) in appointmentList" 
              :key="item.id"
              class="patient-item-card"
            >
              <div class="p-left">
                <!-- 序号 -->
                <div class="p-num">{{ index + 1 }}</div>
                <div class="p-info">
                  <div class="p-name">{{ item.userName }}</div>
                  <el-tag size="small" effect="light">{{ item.departmentName }}</el-tag>
                </div>
              </div>
              
              <div class="p-right">
                <el-button type="primary" plain round @click="handleCallPatient(item)">叫号</el-button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </el-config-provider>
</template>

<script setup>
/**
 * 依赖引入
 */
import {
  gettoken,
  getDepartmentList,
  getUserListByDepartmentId,
  messageSend
} from "@/api/wecom"; // 确保这些 API 路径在你的项目中存在

import { InfoFilled, Clock } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ref, reactive, computed, onMounted } from "vue";
import moment from "moment";
import "moment/dist/locale/zh-cn"; // 引入中文包
import Cookies from "js-cookie";
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { createAppointment, getAppointmentList } from "@/api/appointment"; 

// 初始化 Moment 语言
moment.locale('zh-cn');

// --- 响应式数据 ---
const currentView = ref('patient');
const userlist = ref([]);
const appointmentList = ref([]); // 医生端列表数据
const submitting = ref(false);

const form = reactive({
  userId: '',
  userName: '',
  departmentName: '',
  bookTime: null 
});

// --- Element Plus 配置 ---

// 2. 禁止选择过去时间 (当前时间之前)
const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7; // 简单禁用昨天以前
};

// 3. 默认时间选择
const defaultTime = new Date(2000, 1, 1, 9, 0, 0);

// --- 核心逻辑 ---

// 初始化加载
onMounted(() => {
  fetchWecomData();
  refreshDoctorList();
});

// 1. 获取企业微信人员数据
const fetchWecomData = async () => {
  try {
    const res = await gettoken();
    if (res.access_token) {
      Cookies.set("wx_access_token", res.access_token);

      const dep_res = await getDepartmentList(res.access_token);
      if (dep_res.department?.length > 0) {
        const promises = dep_res.department.map(async (item) => {
          const result = await getUserListByDepartmentId(item.id, res.access_token);
          return (result.userlist || []).map((user) => ({
            ...user,
            department_name: item.name
          }));
        });
        const results = await Promise.all(promises);
        const allUsers = results.flat();
        // 根据 userid 去重
        userlist.value = [...new Map(allUsers.map((user) => [user.userid, user])).values()];
      }
    }
  } catch (error) {
    console.error("API Error:", error);
    ElMessage.warning('无法获取人员列表，请检查网络');
  }
};

// 3. 读取预约 -> 从 IndexedDB 查询
const refreshDoctorList = async () => {
  try {
    // === 变化在这里 ===
    const res = await getAppointmentList();
    // 根据你的 request 封装，res 可能是直接的数据列表，也可能是 res.data
    // 假设 res 就是后端返回的 list
    appointmentList.value = res; 
  } catch (error) {
    console.error(error);
  }
};

// 4. 医生叫号操作
const handleCallPatient = (patient) => {
  const timeStr = moment(patient.bookTime).format('HH:mm');
  
  ElMessageBox.confirm(
    `患者：${patient.userName} (预约 ${timeStr})\n确认发送叫号通知吗？`,
    '叫号确认',
    {
      confirmButtonText: '确认呼叫',
      cancelButtonText: '取消',
      type: 'primary',
      center: true
    }
  ).then(() => {
    sendWecomMessage(patient);
  }).catch(() => {});
};

// 模拟发送接口
const sendWecomMessage = async (patient) => {
  const access_token = Cookies.get("wx_access_token");
  const res = await messageSend(access_token, patient.userId)
  if(res.errmsg === 'ok'){
    ElMessage.success(`已发送通知给：${patient.userName}`);
  } else {
    ElMessage.error(`发送通知给${patient.userName}失败`);
  }
};

// --- 辅助函数 ---

// 页面顶部显示的当前日期
const todayDateDisplay = computed(() => moment().format('YYYY年MM月DD日 dddd'));

setInterval(function () {
  refreshDoctorList();
}, 3000);

</script>

<style>
/* 字体引入 (保持你原有的配置) */
@font-face {
  font-family: "FZLTHK";
  src: url("@/assets/fonts/FZLTHK.woff2") format("woff2");
}
@font-face {
  font-family: "FZLTCHK";
  src: url("@/assets/fonts/FZLTCHK.woff2") format("woff2");
}

body {
  margin: 0;
  font-family: "FZLTHK", sans-serif;
  -webkit-tap-highlight-color: transparent; /* 移除移动端点击高亮 */
}
</style>

<style scoped>
/* 应用容器 */
.app-container {
  max-width: 600px;
  margin: 0 auto;
  background-color: #f5f7fa;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部 Tab */
.nav-tabs {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  background: #fff;
  padding: 10px 0;
  box-shadow: 0 4px 12px rgba(0,0,0,0.03);
}

.tab-item {
  flex: 1;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  color: #909399;
  padding: 8px 0;
  cursor: pointer;
  transition: all 0.3s;
  border-bottom: 3px solid transparent;
  line-height: 1.4;
}
.tab-item .sub-text {
  font-size: 11px;
  font-weight: normal;
  opacity: 0.8;
}
.tab-item.active {
  color: #409EFF;
  border-bottom-color: #409EFF;
}

/* 内容区 */
.content-body {
  padding: 20px;
  flex: 1;
}

/* 通用 Helper */
.full-width {
  width: 100% !important;
}
.animate-fade {
  width: 100%;
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 1. 患者端样式 */
.form-card {
  border-radius: 12px;
  border: none;
}
.card-header {
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}
.custom-option {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
.option-name { font-size: 15px; color: #333; }
.option-dept { font-size: 12px; color: #999; }

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: bold;
  margin-top: 15px;
  box-shadow: 0 4px 10px rgba(64, 158, 255, 0.3);
}

.tips {
  margin-top: 25px;
  padding: 0 10px;
}
.tips p {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #909399;
  margin: 8px 0;
}

/* 2. 医生端样式 */
.header-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}
.header-status h3 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.patient-item-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  cursor: pointer;
  transition: transform 0.1s, background-color 0.2s;
  border-left: 4px solid transparent;
}
.patient-item-card:active {
  transform: scale(0.99);
  background-color: #f0f7ff;
}
/* 今天的预约左侧无特殊，未来的预约左侧加个颜色条区分 */
.patient-item-card:has(.is-future) {
  border-left-color: #e6a23c;
}

.p-left {
  display: flex;
  align-items: center;
  gap: 15px;
}
.p-num {
  font-family: "FZLTCHK", sans-serif;
  font-size: 24px;
  color: #409EFF;
  min-width: 32px;
  text-align: center;
}
.p-info .p-name {
  font-size: 17px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.p-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.p-time {
  font-size: 14px;
  color: #409EFF;
  background: #ecf5ff;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}
.p-time.is-future {
  color: #e6a23c;
  background: #fdf6ec;
}

.debug-bar {
  text-align: center;
  margin-top: 30px;
  opacity: 0.6;
}

/* 仅在屏幕宽度小于 768px (手机) 时生效 */
@media screen and (max-width: 768px) {
  .mobile-center-popper {
    position: fixed !important;
    top: 50% !important;
    left: 50% !important;
    transform: translate(-50%, -50%) !important;
    margin: 0 !important;
    /* 手机端稍微把宽度放大一点以防显示不全 */
    max-width: 90vw !important; 
  }

  .mobile-center-popper .el-popper__arrow {
    display: none !important;
  }
}
</style>