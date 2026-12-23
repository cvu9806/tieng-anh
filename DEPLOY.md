# Đưa app lên Railway

App lưu dữ liệu trong một file SQLite, nên cần **một ổ đĩa (Volume)** và **chỉ chạy 1 bản** (numReplicas = 1, đã đặt trong `railway.json`).

## Các bước

1. Đăng nhập https://railway.com bằng GitHub, chọn **New Project → Deploy from GitHub repo → cvu9806/tieng-anh**. Railway tự đọc `railway.json` và build bằng `Dockerfile`.
2. Trong service vừa tạo, mở **Settings → Volumes → Add Volume**, Mount path: `/data`.
3. Mở **Variables**, thêm:

   | Biến | Giá trị |
   |---|---|
   | `DATABASE_PATH` | `/data/app.db` |
   | `APP_URL` | địa chỉ app, ví dụ `https://tieng-anh.up.railway.app` (dùng trong link email) |
   | `CRON_SECRET` | một chuỗi ngẫu nhiên dài, dùng cho nhắc học |
   | `RESEND_API_KEY`, `MAIL_FROM` | để gửi email quên mật khẩu và nhắc học (tạo ở https://resend.com, cần xác minh tên miền gửi). Bỏ trống thì email chỉ in ra log |
   | `ANTHROPIC_API_KEY` | không bắt buộc, để chấm Viết và nhận xét Nói bằng AI. Nên đặt hạn mức chi tiêu trong Claude Console |
   | `ANTHROPIC_MODEL`, `AI_WRITING_PER_WEEK`, `AI_SPEAKING_PER_WEEK`, `AI_TOTAL_PER_DAY` | không bắt buộc, chọn model chấm và giới hạn lượt chấm AI (xem README) |

4. **Settings → Networking → Generate Domain** để có địa chỉ công khai. Kiểm tra `https://<địa-chỉ>/api/health` trả về `{"ok":true}`.

## Email nhắc học (tùy chọn)

Tạo thêm một service **Cron** trong cùng project (image bất kỳ có `curl`, ví dụ `curlimages/curl`), lịch `0 * * * *`, lệnh:

```
curl -s -X POST -H "Authorization: Bearer $CRON_SECRET" $APP_URL/api/cron/reminders
```

Mỗi giờ nó gửi email cho người có giờ nhắc rơi vào giờ đó (giờ Việt Nam), hôm nay chưa học, chưa bị nhắc, và chưa tắt nhắc trong Cài đặt.

## Sao lưu

File dữ liệu nằm ở `/data/app.db` trên Volume. Railway có chụp Volume (Backups) trong Settings; nên bật lịch sao lưu hằng ngày trước khi mời người dùng thật.

## Khi nào cần đổi sang Postgres

Khi cần chạy nhiều bản cùng lúc, hoặc muốn dùng Vercel. Phần truy vấn đã gom trong `lib/db.ts` và `lib/learning.ts` để dễ chuyển.
