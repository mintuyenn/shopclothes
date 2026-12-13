# PROGRESS (Agent cập nhật file này sau mỗi task)

Mỗi task đi qua 4 trạng thái, theo đúng thứ tự: **Xong (local)** → **Đã báo cáo** → **Chủ dự án xác nhận** → **Đã push**.
Chỉ khi cả bốn cột được tick (kèm SHA) mới được bắt đầu task kế tiếp.

| Task | Nội dung | Xong (local) | Đã báo cáo | Chủ dự án xác nhận | Đã push (SHA) |
|------|----------|:---:|:---:|:---:|:---:|
| T01 | Hạ tầng: validate env, Redis client, docker-compose, đồng bộ Node/cổng, bộ khung test, endpoint health | [x] | [x] | [x] | [x] `4512b43ffca7eef8b83796cf00565e6bbe27cf97` |
| T02 | Index cần thiết (workflow đã push; User.phone unique chờ xử lý dữ liệu trùng) | [x] | [x] | [x] | [x] `3028a5d` |
| T03 | Redis cache cho API danh sách sản phẩm + load test | [ ] | [ ] | [ ] | [ ] |
| T04 | Rate limiting cho endpoint auth/OTP/AI | [ ] | [ ] | [ ] | [ ] |
| T05 | Tìm kiếm sản phẩm ở phía DB (không tải toàn bộ collection) | [ ] | [ ] | [ ] | [ ] |
| T06 | RAG: bảng vector `kb_chunks`, ingest, truy xuất hybrid, đánh giá recall@k/MRR | [ ] | [ ] | [ ] | [ ] |
| T07 | Chatbot RAG + tool calling (backend + ChatWidget có trích dẫn nguồn) | [ ] | [ ] | [ ] | [ ] |
| T08 | Bảo mật và vệ sinh code (helmet, validation, error handler, check-order, OTP, tùy chọn cookie auth) | [ ] | [ ] | [ ] | [ ] |
| T09 | Độ phủ test + GitHub Actions CI | [ ] | [ ] | [ ] | [ ] |
| T10 | README (EN + VI), tài liệu, đếm lại endpoint/model, `docs/CV_SYNC.md` | [ ] | [ ] | [ ] | [ ] |

**Task đang làm:** T02 và workflow tự động hóa đã push lên nhánh; workflow chỉ kích hoạt sau khi merge vào `main`. Atlas còn thiếu unique `User.phone` do dữ liệu trùng; chưa bắt đầu T03.

## Nhật ký bằng chứng
- 2026-12-13 · T01 · `cd backend && npm ci` · đạt (npm cảnh báo môi trường hiện tại là Node 22.12; yêu cầu task là Node 20).
- 2026-12-13 · T01 · `cd backend && npm test -- --detectOpenHandles` · đạt, 3 suites / 4 tests, không còn open handle.
- 2026-12-13 · T01 · `cd backend && npm run lint` · đạt.
- 2026-12-13 · T01 · `cd frontend && npm ci` · không đạt do EPERM xóa binary LightningCSS đang bị tiến trình Vite có sẵn giữ khóa; `npm install` phục hồi dependency thành công.
- 2026-12-13 · T01 · `cd frontend && npm run lint` · đạt, 0 lỗi / 22 warning hook hiện có; đổi alias để giữ nguyên `motion` và bổ sung nhận diện tham số JSX trong rule unused-vars.
- 2026-12-13 · T01 · `cd frontend && npm run build` · đạt; Vite cảnh báo Node 20.18.1 thấp hơn yêu cầu 20.19+, nên engines được siết thành `>=20.19.0 <21`.
- 2026-12-13 · T01 · `cd backend && npm test -- --detectOpenHandles && npm run lint` dưới Node 20.18.1 · đạt, 3 suites / 4 tests, backend lint đạt.
- 2026-12-13 · T01 · `docker compose --env-file .env.example config --quiet` · cấu hình Compose hợp lệ; chưa chạy build/up do Docker Desktop daemon không hoạt động (pipe Docker Linux engine không tồn tại).
- 2026-12-13 · T01 · `git diff --check` · đạt.
- 2026-12-13 · T01 · `docker compose --env-file .env.example up --build -d` · lần đầu phát hiện quyền ghi thiếu ở `/app`, sau đó app thiếu OAuth strategy khi key tùy chọn để trống; đã sửa cả hai và lần sau build + start đủ 4 service healthy.
- 2026-12-13 · T01 · `GET /api/health`, `GET /api/categories`, frontend `GET /` · Mongo/Redis up, categories `[]`, frontend HTTP 200.
- 2026-12-13 · T01 · `docker compose stop redis` + gọi health/categories · health chuyển `redis: down`, Mongo vẫn up, categories vẫn trả `[]`; Redis bật lại thì health báo up.
- 2026-12-13 · T01 · `docker compose down` · dừng/xóa containers và network kiểm thử; giữ volume `mongo-data`.
- 2026-12-13 · T01 · `cd backend && npm test -- --detectOpenHandles && npm run lint` · đạt, 3 suites / 5 tests; lint đạt.
- 2026-12-13 · T01 · `cd frontend && npm run lint && npm run build` · đạt, 0 lỗi lint (22 warning hook có sẵn), build đạt.
- T01 · `git push -u origin feat/T01-infra` · thành công; remote branch trỏ tới `4a3adbdf66c5a508963ba22fd538b710412fe4a0` (GitHub thông báo repository đã chuyển sang `mintuyenn/shopclothes`).
- 2026-12-13 · T01 follow-up · Frontend lint/build với Node `26.15.0` · đạt; 0 lỗi lint, 22 cảnh báo hook có sẵn.
- 2026-12-13 · T01 follow-up · `docker build --pull -t shop-clothes-frontend-node26-check -f frontend/Dockerfile frontend` · đạt; Node 26 image chạy `npm ci` và production build thành công.
- T01 follow-up · `git push origin feat/T01-infra` · thành công; commit runtime `4512b43ffca7eef8b83796cf00565e6bbe27cf97` đã xác nhận trên remote.
- 2026-12-13 · T02 · `npm --prefix backend run lint` · đạt.
- 2026-12-13 · T02 · `npm --prefix backend test -- --runTestsByPath tests/indexes.test.js` · đạt, 1 suite / 5 tests.
- 2026-12-13 · T02 · `node --check` cho scripts/tests index và `docker compose --env-file .env.example config --quiet` · đạt.
- 2026-12-13 · T02 · Theo yêu cầu chủ dự án, bỏ seed/benchmark dữ liệu lớn.
- T02 · Commit `317b62e00559c419d9d800920967c402fcab754b` · push thành công lên `feat/T02-indexes-benchmark`.
- 2026-12-13 · T02 · Chạy `indexes:add` trên Atlas: các index được tạo; unique `User.phone` dừng do có dữ liệu trùng. Kiểm tra metadata xác nhận index còn lại đã hiện diện; không sửa/xóa document.
- 2026-12-13 · T02 · Thêm preflight User.phone và chạy lại lint/focused test · đạt; script dừng trước index creation nếu còn phone trùng.
- 2026-12-13 · T02 follow-up · Thêm GitHub Actions workflow chạy migration khi model/index scripts được push lên `main`; cần secret `INDEX_DB_URI` trong environment `production`. Chưa push follow-up.
- 2026-12-13 · T02 follow-up · Backend lint, 5 focused tests và parse YAML workflow · đạt.
- T02 follow-up · Commit `3028a5d` · push workflow tự động hóa lên `feat/T02-indexes-benchmark`; chưa chạy CI vì chưa merge `main`.
- T02 · Commit `65f04f1` · push thành công; preflight phone trùng đã được cập nhật.

## NEEDS OWNER
- T01 · Xác nhận Node.js `26.x` trong Vercel Project Settings. Các thay đổi có sẵn trong worktree được giữ ngoài commit; Google OAuth thật chưa smoke-test vì không có credential, và endpoint OAuth trả 503 rõ khi chưa cấu hình.
- T02 · Chủ dự án chọn giữ tính duy nhất của User.phone; cần rà soát và xử lý các bản ghi phone trùng sau khi backup, rồi chạy lại `indexes:add`. Không tự sửa/xóa document.
- T02 follow-up · Cần cấu hình GitHub environment `production` với secret `INDEX_DB_URI`; workflow sẽ dừng an toàn cho tới khi dữ liệu phone trùng được xử lý.

## Decisions
- T01 · Redis chỉ khởi tạo khi có `REDIS_URL`, health trước global rate limiter, và Google OAuth chỉ đăng ký khi đủ credentials · đảm bảo compose/dev chạy được với tích hợp tùy chọn vắng mặt, endpoint OAuth báo lỗi cấu hình rõ.
- T01 · Giữ MongoDB Memory Server + Supertest cho tests; giữ package `mongodb` vì migration script đang dùng `MongoClient`; bỏ package thừa `bcrypt`, `crypto`, `body-parser`.
- T02 · Chỉ khai báo index cần cho truy vấn hiện có; script dùng `Model.createIndexes()` thay vì `syncIndexes()` để không xóa index đang có trên Atlas.
