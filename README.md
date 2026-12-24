# phone-server

手机验证码服务

所有 `/api/v0` 接口必须通过请求头携带环境变量 `TOKEN` 配置的令牌：

```http
x-api-token: <TOKEN>
```

`/healthz` 不需要令牌。

## 接口

### 发送验证码

```http
POST /api/v0/auth/phone-otp/send
Content-Type: application/json

{ "phone_number": "13800138000" }
```

成功响应：

```json
{ "code": 0, "message": "ok" }
```

失败响应示例：

```json
{ "code": -1, "message": "请输入正确的手机号" }
```

### 校验验证码

```http
POST /api/v0/auth/phone-otp/check
Content-Type: application/json

{ "phone_number": "13800138000", "otp": "123456" }
```

成功响应：

```json
{ "code": 0, "message": "ok" }
```

验证码错误或过期返回 HTTP 409：

```json
{ "code": -1, "message": "验证码错误或已过期" }
```

### 健康检查

```http
GET /healthz
```

## 开发

```bash
npm install
npm run dev
```

默认监听 `http://localhost:9899`。

## 构建

```bash
npm run build
npm start
```
