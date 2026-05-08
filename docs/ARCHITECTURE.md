# 项目架构

```text
zhiwo-schedule/
  apps/
    api/                         # Node.js 20 + Express 4 + Prisma 后端
      prisma/schema.prisma        # PostgreSQL 15 数据模型
      src/routes/                 # REST API 路由
      src/services/               # 认证、任务、AI、规划、同步、提醒策略
      tests/                      # Jest + Supertest/单元测试
    mobile/                      # React Native CLI 移动端业务工程
      src/components/             # Paper 组件封装
      src/screens/                # 输入、待办、归档、规划、设置
      src/services/               # API、语音、加密存储、通知、日历、离线队列
      src/stores/                 # Zustand 状态
      __tests__/                  # Jest 单元测试
  packages/
    shared/                      # 前后端共享类型、DTO、Prompt、校验函数
  docs/                          # 启动、部署、打包说明
```

## 核心数据模型

- `packages/shared/src/models.ts` 1:1 实现 `User`、`TaskType`、`Priority`、`ScheduleTask`、`ScheduleFrame`。
- `apps/api/prisma/schema.prisma` 原样实现三张核心表，并增加：
  - `UserHabitProfile`：用户手动修正、提醒偏好、规划偏好。
  - `SyncBinding` / `SyncCursor`：Google、Outlook、飞书、钉钉同步适配层状态。
  - `SyncOutbox`：云端离线同步 outbox。

## 分模块实现

- 输入模块：`apps/mobile/src/screens/VoiceInputScreen.tsx`、`ManualTaskScreen.tsx`、`services/voiceService.ts`。
- 日程规划：`apps/mobile/src/screens/PlanningScreen.tsx`、`apps/api/src/services/frame.service.ts`。
- 任务管理与提醒：`TodayTasksScreen.tsx`、`CompletedScreen.tsx`、`services/reminderService.ts`、`apps/api/src/services/task.service.ts`。
- AI 决策：`packages/shared/src/prompts.ts`、`apps/api/src/services/openai.service.ts`。
- 隐私与离线：`PrivacyConsentDialog.tsx`、`services/secureStorage.ts`、`services/offlineQueue.ts`。

## API 接口

- `POST /auth/register`
- `POST /auth/login`
- `GET /users/me/export`
- `DELETE /users/me/delete`
- `GET /tasks`
- `POST /tasks`
- `POST /tasks/bulk`
- `POST /tasks/conflicts`
- `PATCH /tasks/:taskId`
- `POST /tasks/:taskId/complete`
- `POST /tasks/:taskId/restore`
- `POST /tasks/:taskId/overdue-action`
- `POST /ai/transcribe`
- `POST /ai/parse-task`
- `POST /ai/classify-task`
- `POST /ai/modify-task`
- `POST /frames/generate`
- `POST /frames/:frameId/regenerate`
- `POST /frames/:frameId/create-tasks`
- `POST /sync/import-calendar`
- `GET|POST /sync/providers/:provider/*`
