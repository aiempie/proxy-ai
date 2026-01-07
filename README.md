# Express Proxy Server

Ứng dụng Express đơn giản để nhận request và forward tất cả thông tin (headers, body, params, query) đến server đích.

## Cài đặt

```bash
pnpm install
```

## Cấu hình

Chỉnh sửa file `.env` để cấu hình (hoặc copy từ `.env.example`):

```bash
PORT=3000
TARGET_URL=http://192.168.31.200:8317
NODE_ENV=development
```

### Biến môi trường

- **PORT**: Port mà proxy server sẽ lắng nghe (mặc định: 3000)
- **TARGET_URL**: URL của server đích để forward requests
- **NODE_ENV**: Môi trường chạy (`development` hoặc `production`)
  - `development`: Log đầy đủ thông tin (method, path, query, headers, body, params, response data)
  - `production`: Log tối thiểu (chỉ path, host header, authorization header, và response status)

## Chạy ứng dụng

### Development mode (với nodemon - tự động restart khi có thay đổi)

```bash
pnpm dev
```

### Production mode

```bash
pnpm start
```

## Sử dụng

Server sẽ lắng nghe trên port 3000 (hoặc port được cấu hình trong `.env`).

Mọi request gửi đến server này sẽ được forward đến `http://192.168.31.200:8317` với đầy đủ thông tin:

- Method (GET, POST, PUT, DELETE, etc.)
- Path và query parameters
- Headers
- Body
- IP address
- Timestamp

### Ví dụ:

```bash
# GET request
curl http://localhost:3000/api/test?param1=value1

# POST request với JSON body
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John", "email": "john@example.com"}'

# PUT request với custom headers
curl -X PUT http://localhost:3000/api/users/123 \
  -H "Authorization: Bearer token123" \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane"}'
```

## Cấu trúc dữ liệu được gửi đến target server

```json
{
  "method": "POST",
  "path": "/api/users",
  "query": {},
  "headers": {
    "content-type": "application/json",
    "user-agent": "curl/7.64.1",
    ...
  },
  "body": {
    "name": "John",
    "email": "john@example.com"
  },
  "params": {},
  "originalUrl": "/api/users",
  "ip": "::1",
  "timestamp": "2026-01-07T16:57:11.000Z"
}
```

## Logs

Server sẽ log tất cả các request nhận được và response từ target server ra console để dễ dàng debug.
