# 启动、编译、部署说明

## 环境要求

- Node.js `20+`，npm `10+`
- PostgreSQL `15+`
- iOS：Xcode 15+，CocoaPods
- Android：Android Studio，JDK 17，Android SDK 35+

当前仓库没有提交原生 `ios/`、`android/` 产物；移动端业务源码已在 `apps/mobile/src`。首次运行时用 React Native CLI 生成原生模板，再保留本仓库源码。

## 安装依赖

```bash
npm install
npm run build --workspace @zhiwo/shared
```

## 后端启动

1. 启动 PostgreSQL：

```bash
docker compose up -d postgres
```

2. 复制环境变量：

```bash
cp apps/api/.env.example apps/api/.env
```

3. 修改 `apps/api/.env`：

```text
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/zhiwo?schema=public
JWT_SECRET=至少32位随机字符串
OPENAI_API_KEY=你的OpenAI API Key
```

4. 生成 Prisma Client 并迁移：

```bash
npm run prisma:generate --workspace @zhiwo/api
npm run prisma:migrate --workspace @zhiwo/api
```

5. 启动 API：

```bash
npm run dev --workspace @zhiwo/api
```

健康检查：

```bash
curl http://localhost:4000/health
```

## 移动端原生模板生成

在临时目录生成 RN CLI 模板，再把原生目录移入本仓库：

```bash
npx @react-native-community/cli init ZhiwoSchedule --version 0.85.3 --skip-install
cp -R ZhiwoSchedule/android apps/mobile/android
cp -R ZhiwoSchedule/ios apps/mobile/ios
```

确认 `apps/mobile/index.js` 注册名为 `ZhiwoSchedule`。如果模板生成的 `app.json` 名称不同，改成：

```json
{
  "name": "ZhiwoSchedule",
  "displayName": "知我日程表"
}
```

安装依赖后启动 Metro：

```bash
npm run start --workspace @zhiwo/mobile
```

Android：

```bash
npm run android --workspace @zhiwo/mobile
```

iOS：

```bash
cd apps/mobile/ios
pod install
cd ../../..
npm run ios --workspace @zhiwo/mobile
```

## iOS 权限配置

在 `apps/mobile/ios/ZhiwoSchedule/Info.plist` 增加：

```xml
<key>NSMicrophoneUsageDescription</key>
<string>用于语音录入日程</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>用于离线语音识别兜底</string>
<key>NSCalendarsUsageDescription</key>
<string>用于导入和同步系统日历</string>
```

## Android 权限配置

在 `apps/mobile/android/app/src/main/AndroidManifest.xml` 增加：

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.READ_CALENDAR" />
<uses-permission android:name="android.permission.WRITE_CALENDAR" />
```

Android 12+ 若需要精确闹钟，可按业务审核要求追加：

```xml
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
```

## 打包

Android Release：

```bash
cd apps/mobile/android
./gradlew assembleRelease
```

iOS Release：

```bash
cd apps/mobile/ios
pod install
open ZhiwoSchedule.xcworkspace
```

在 Xcode 中选择 `Any iOS Device` 后 Archive。

## 测试

```bash
npm test
npm run typecheck
```

如果只跑单个工作区：

```bash
npm run test --workspace @zhiwo/api
npm run test --workspace @zhiwo/mobile
```

## 第三方同步与短信

Google、Outlook、飞书、钉钉、短信均已提供 provider 适配层和配置位。填入平台凭据后，将真实 OAuth、拉取、推送逻辑接入 `apps/api/src/services/sync.service.ts` 对应 provider 即可启用。
