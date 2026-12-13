# T01 — Nền tảng hạ tầng

**Mục tiêu:** một baseline dev/prod tái lập được để mọi task sau xây lên trên.
**Nhánh:** `feat/T01-infra`

## Phạm vi
1. **Validate env** — `backend/src/config/env.js`: load dotenv một lần, kiểm tra bằng hàm tự viết nhỏ hoặc `zod`.
   Bắt buộc: `MONGODB_CONNECTIONSTRING`, `JWT_SECRET` (>= 32 ký tự ngoài môi trường test). Tùy chọn: `REDIS_URL`,
   `OPENAI_API_KEY`, `OPENAI_MODEL` (lấy từ env, không hard-code giả định về model), `PORT` (mặc định **5000**).
   Lỗi thì dừng ngay với thông báo rõ. Thay các chỗ đọc trực tiếp `process.env.*` khi hợp lý (tối thiểu server/db/auth).
2. **Redis client** — `backend/src/config/redis.js` dùng `ioredis`: `lazyConnect`, chiến lược retry có giới hạn,
   handler `error` chỉ log một lần mỗi lần đổi trạng thái, export `getRedis()` (trả `null` khi tắt/hỏng) và `closeRedis()`.
3. **Endpoint health** — `GET /api/health` -> `{ status, mongo: "up|down", redis: "up|down|disabled", uptime }`
   (không auth, không lộ secret, không bị rate limit gắt).
4. **Docker** — `docker-compose.yml` gồm `mongo:7` (có volume), `redis:7-alpine`, `backend`, `frontend` (image nginx hiện có).
   Có healthcheck, `depends_on: condition: service_healthy`. Thêm `.dockerignore` cho cả hai app. Đồng bộ Node **20** ở
   `engines`, Dockerfile và tài liệu. Sửa lệch cổng (EXPOSE/`PORT`/compose đều 5000). Dockerfile backend: `npm ci --omit=dev`, chạy bằng user không phải root.
5. **File env mẫu** — `backend/.env.example`, `frontend/.env.example` (kiểm tra frontend đọc URL API bằng biến nào và ghi lại biến đó),
   `.env.example` ở gốc cho compose.
6. **Dọn dependency** — chỉ giữ một trong `bcrypt`/`bcryptjs` (xem cái nào đang được import), bỏ package npm `crypto`
   (Node có sẵn), bỏ `body-parser` nếu không dùng, bỏ driver `mongodb` nếu không dùng (đã có Mongoose).
7. **Bộ khung test** — backend: Jest + Supertest + `mongodb-memory-server` (+ `ioredis-mock` về sau). Cấu hình ESM
   (`NODE_OPTIONS=--experimental-vm-modules`). Export `createApp()` từ `src/app.js`, để `server.js` chỉ lo listen/khởi động,
   nhờ đó test import app mà không mở cổng. Thêm một smoke test (`/api/health`, `GET /api/categories`).
8. Script `npm test`, `npm run lint` cho backend (ESLint flat config, rule tối thiểu).

## Tiêu chí chấp nhận
- `docker compose up --build` khởi động đủ bốn service; `curl localhost:5000/api/health` cho thấy mongo up, redis up.
- Dừng container redis thì health báo `redis: down` trong khi API vẫn phục vụ (kiểm tra thủ công, ghi vào PROGRESS).
- `cd backend && npm test` qua; không test nào cần Mongo/Redis thật.
- Không đổi hành vi endpoint hiện có (diff các `app.use("/api/...")` chỉ thêm, không bớt).

## Kiểm chứng
```bash
docker compose up --build -d && sleep 10 && curl -s localhost:5000/api/health
docker compose stop redis && curl -s localhost:5000/api/health && curl -s localhost:5000/api/categories | head -c 200
cd backend && npm test
```

## Decisions
- Tách cấu hình env trong `src/config/env.js` và dùng một lần qua ESM module cache; chỉ yêu cầu JWT dài tối thiểu 32 ký tự ngoài môi trường test để smoke tests không cần secret thật.
- Redis chỉ được khởi tạo khi `REDIS_URL` có cấu hình; retry giới hạn 5 lần và `getRedis()` chỉ trả client ở trạng thái sẵn sàng để caller có thể bỏ qua Redis.
- Đặt health endpoint trước global rate limiter để endpoint kiểm tra không bị giới hạn bởi limiter dùng chung; giữ nguyên 11 route module hiện tại.
- Dùng Jest ESM + Supertest + MongoDB Memory Server cho hai smoke test, không phụ thuộc Mongo/Redis bên ngoài.
- Giữ package `mongodb` vì script `migrate-products.js` import `MongoClient`; bỏ `bcrypt`, `crypto` npm và `body-parser` vì không được import (auth đang dùng `bcryptjs`, crypto là module Node).
- Compose yêu cầu `JWT_SECRET` từ file `.env` thay vì chứa secret mặc định; sao chép `.env.example` thành `.env` và đặt giá trị ngẫu nhiên đủ dài trước khi chạy.

## Kết thúc task — CỔNG XÁC NHẬN (bắt buộc)
1. Cập nhật `PROGRESS.md` (Xong local) và viết `docs/agent/pr/T01.md`.
2. **Gửi báo cáo** theo `03-TASK-REPORT-TEMPLATE.md` trong khung chat, rồi **DỪNG và chờ chủ dự án xác nhận**.
3. Chỉ sau khi được xác nhận rõ ràng: push lên GitHub theo "Cổng xác nhận" trong `02-WORKFLOW.md`, rồi báo SHA/link.
4. Chỉ sau khi push thành công mới được bắt đầu **T02 — Index + benchmark**.
