# Chặng · Web học tiếng Anh từ 0 đến IELTS 8.5+ (MVP)

Bản MVP chạy được thật: nhiều người dùng, quên mật khẩu, bài xếp chặng, lộ trình 8 chặng, bài học và bài tập có chấm, ôn tập thẻ, sổ lỗi, tiến bộ và ước tính thời gian về đích, kiểm tra cuối chặng, nhắc học (lịch điện thoại, email), luyện Nói (đọc theo mẫu, trả lời IELTS Part 1, 2 có thẻ đề và 1 phút chuẩn bị, Part 3) và Viết (15 đề từ email công sở tới Task 2 band 8), kế hoạch học mỗi ngày theo số phút người học chọn, ngày đóng băng chuỗi, mục tiêu tuần, 12 huy hiệu, trang quản trị, 6 đề thi thử rút gọn đủ 4 kỹ năng có quy ra band (/mock), nghe chép chính tả (/practice/listening), chọn giọng đọc Mỹ/Anh và tốc độ, lưu ghi âm khi luyện Nói để nghe lại (/practice/recordings).

Đưa lên mạng: xem [DEPLOY.md](DEPLOY.md) (Railway). Giao diện ưu tiên điện thoại (font Be Vietnam Pro, nền #F6F5F1, xanh #2449D8, cam #E07A2E).

## Chạy thử

Cần Node.js 22.13 trở lên (dùng SQLite có sẵn của Node, không cần cài cơ sở dữ liệu).

```bash
npm install
npm run build
npm start            # mở http://localhost:3100 (đổi cổng: npm start -- -p 4000)
# hoặc khi phát triển: npm run dev
npm test             # 33 bài test logic: chấm bài, xếp chặng, ôn tập, chuỗi ngày, Nói, Viết, ước tính lộ trình, sổ lỗi, đóng băng chuỗi, kế hoạch ngày, huy hiệu
```

Biến môi trường (xem `.env.example`):

| Biến | Ý nghĩa |
|---|---|
| `DATABASE_PATH` | File SQLite, mặc định `./data/app.db` |
| `ANTHROPIC_API_KEY` | Không bắt buộc. Có thì chấm Viết bằng Claude, không có thì dùng bộ chấm sơ bộ theo quy tắc |
| `ANTHROPIC_MODEL` | Mặc định `claude-opus-5-5` |
| `APP_URL` | Địa chỉ công khai, dùng trong link email |
| `RESEND_API_KEY`, `MAIL_FROM` | Gửi email quên mật khẩu, nhắc học. Bỏ trống thì email in ra log máy chủ (chạy trên máy: xem link đặt lại mật khẩu trong cửa sổ terminal) |
| `CRON_SECRET` | Bảo vệ `POST /api/cron/reminders` (gọi mỗi giờ để gửi email nhắc) |
| `INSECURE_COOKIES=1` | Chỉ dùng khi chạy `npm start` qua http không có https (thử trên máy) |

### Thử micro trên điện thoại

Trình duyệt chỉ cho dùng micro trên trang https hoặc localhost. Mở `http://<IP máy tính>:3100` trên điện thoại thì micro bị chặn (app sẽ hiện hướng dẫn). Để thử trên điện thoại trong mạng nhà:

```bash
npm run dev:https     # https://<IP máy tính>:3100, chứng chỉ tự ký: bấm Nâng cao → Tiếp tục
```

Khi đưa web lên dịch vụ có https thì không cần bước này.

## Cấu trúc

```
app/            các màn hình (Next.js App Router) và app/actions.ts (xử lý phía server)
components/     thành phần giao diện: chạy bài tập, thẻ ôn tập, Nói, Viết...
content/        nội dung học: 8 chặng, 120 bài (mỗi chặng 0–7 có 15 bài), 6 đề thi thử (content/mock.ts, mock-more.ts), ngân hàng câu xếp chặng, bài kiểm tra cuối chặng 0–7 (mỗi chặng 20 câu, mỗi lần thi bốc ngẫu nhiên 15 câu)
mcp/            máy chủ MCP để kết nối với Claude (core.mjs dùng chung, server.mjs chạy trên máy người dùng)
lib/            logic: đăng nhập, cơ sở dữ liệu, chấm bài, xếp chặng, ôn tập ngắt quãng, chuỗi ngày
tests/          test logic (node --test)
```

Thêm bài học: thêm phần tử vào `content/lessons-*.ts` theo kiểu `Lesson` trong `content/types.ts`. Test `mọi bài tập trong nội dung đều có đáp án hợp lệ` sẽ bắt lỗi đáp án sai chỉ số hoặc câu sắp xếp không khớp.

## Quy tắc chính

- **Xếp chặng**: tự khai mức → câu hỏi thích ứng (đúng lên một mức, sai xuống một mức), tối đa 14 câu. Chặng = mức cao nhất có ít nhất 2 câu đúng ở mức đó trở lên, không cao hơn (mức nghe đúng cao nhất + 1).
- **Mở khóa**: chặng hiện tại mở bài lần lượt; chặng trước mở hết để ôn; chặng sau khóa. Qua bài khi đúng từ 60%.
- **Lên chặng**: kiểm tra cuối chặng đạt từ 70%. Có thể thi vượt trước khi học hết bài.
- **Sổ lỗi**: mọi câu sai (bài học và kiểm tra) vào sổ, quay lại ngày mai rồi 3 ngày sau; đúng 2 lần cách quãng mới gạch. Làm sai thì về lại từ đầu.
- **Kế hoạch hôm nay**: ôn thẻ đến hạn (tối đa 20) → lỗi đến hạn (tối đa 3) → bài mới hoặc kiểm tra cuối chặng → Viết (mỗi tuần một bài) → Nói, cắt theo số phút/ngày.
- **Giữ chân**: lỡ đúng 1 ngày thì tự dùng thẻ đóng băng để giữ chuỗi; mỗi 7 ngày chuỗi được thêm 1 thẻ (giữ tối đa 2). Mục tiêu 6 ngày/tuần. 12 huy hiệu.
- **Ghi âm**: ghi bằng MediaRecorder cùng lúc với nhận dạng giọng nói (~32 kbps, tối đa 3 phút/bản, giữ 100 bản mới nhất mỗi người). Thông tin bản ghi ở bảng `recordings`; âm thanh nằm ở kho chọn bằng `AUDIO_STORE`: `db` (mặc định, bảng `audio_blobs` trong cùng file SQLite, chuyển cơ sở dữ liệu là âm thanh đi theo) hoặc `fs` (thư mục `AUDIO_DIR`). Thêm kho dịch vụ lưu file (S3, R2) chỉ cần viết thêm một `AudioStore` trong `lib/audioStore.ts`.
- **Thi thử**: Nghe/Đọc chấm trên server, quy ra band theo thang 40 câu; Viết và Nói dùng bộ chấm có sẵn; band tổng = trung bình 4 kỹ năng làm tròn kiểu IELTS (.25 lên .5, .75 lên số nguyên). Mỗi đoạn nghe tối đa 2 lần.
- **Audio thật**: câu ví dụ, từ mới, bài nghe, đề thi thử và câu hỏi Nói có file mp3 sẵn trong `public/audio/` (tạo bằng Kokoro TTS, mô hình giấy phép Apache 2.0, chạy offline). Tên file là mã băm của câu (`lib/audioKey.ts`); thiếu file thì app tự dùng giọng đọc của trình duyệt. Sau khi thêm hay sửa nội dung, tạo lại audio:
  ```
  node --experimental-strip-types scripts/audio-texts.ts > /tmp/texts.json
  python scripts/gen_audio.py /tmp/texts.json   # cần kokoro-onnx, ffmpeg; mô hình đặt ở scripts/tts/ (xem đầu file)
  python scripts/gen_audio.py /tmp/texts.json --prune   # xóa file không còn dùng
  ```
- **Học theo khoa học** (`lib/retrieval.ts`, `lib/review.ts`, trang `/how`): mỗi bài đã qua có lịch ôn riêng (bảng `lesson_reviews`: 1 → 3 → 7 → 15 → 33 ngày..., tối đa 120; dưới 50% về lại 1 ngày). `/practice/mixed` là ôn trộn các bài đến hạn, câu xen kẽ khác bài; độ khó tự chỉnh theo 3 lượt gần nhất (dưới 65% nhẹ hơn, trên 90% nhiều câu tự điền hơn). `/practice/mixed?mode=weekly` là ôn tổng hợp tuần 15 câu, ưu tiên bài yếu và lâu chưa ôn. Thẻ từ đã gặp phải tự gõ từ tiếng Anh trước khi lật. Kết quả lượt ôn ở bảng `review_sessions`.
- **Bài mẫu**: 22 đề Viết (ít nhất 2 đề/chặng), đề nào cũng có bài mẫu đủ số từ tối thiểu kèm band và "Điểm hay" (`content/writing-models.ts`); bài mẫu chỉ hiện sau khi nộp, để người học tự viết trước rồi so sánh. 36 câu hỏi Nói (Part 1/2/3) có câu trả lời mẫu có audio, hiện sau khi nhận xét (`content/speaking-more.ts`).
- **Từ vựng theo chủ đề** (`content/topics.ts`, `/practice/vocab`): 16 chủ đề × 12 từ, 2 chủ đề mỗi chặng (chặng 0–3 đời sống, công sở; chặng 4–7 chủ đề IELTS: Environment, Technology, Education, Work, Cities, Society, Science, Government). Mỗi từ có nghĩa, câu ví dụ và audio. Kiểm tra nhanh 8 câu: 5 câu chọn nghĩa rồi 3 câu tự gõ từ tiếng Anh có gợi ý chữ đầu (`lib/topicQuiz.ts`). Thêm cả chủ đề vào thẻ ôn (mã thẻ `topic:<id>#<i>`), đi chung lịch ôn với từ của bài học.
- **Luyện Đọc** (`content/reading.ts`, `content/reading-ielts.ts`, `/practice/reading`): 14 bài theo chặng (chặng 0–1 mỗi chặng 1 bài, chặng 2–7 mỗi chặng 2 bài), từ thông báo ngắn đến bài IELTS Academic 300–450 từ. Dạng câu: True/False/Not Given, Yes/No/Not Given, Matching headings, tìm thông tin theo đoạn, chọn đáp án, điền từ; mỗi dạng có mẹo (`content/readingTips.ts`). Chấm trên server, giải thích trích câu chứa đáp án, làm lại câu sai; lượt làm lưu ở bảng `reading_attempts`. Test kiểm tra từ cần điền phải có nguyên văn trong bài.
- **Mở khóa toàn bộ**: tài khoản trong `ADMIN_EMAILS` luôn vào được mọi bài, mọi chặng và kiểm tra cuối chặng; đặt `UNLOCK_ALL=1` để mở cho mọi tài khoản (xem thử). Người học thường vẫn mở bài dần theo lộ trình.
- **Luyện Nghe** (`content/listening.ts`, `/practice/listening/tests`): 14 bài theo chặng, từ hội thoại ngắn đến kiểu IELTS Section 1–4 (điền phiếu, chọn đáp án, nối thông tin, bẫy đổi ý). Audio thật nhiều giọng (lời thoại dạng `Tên: ...`), nghe tối đa 2 lần, nộp xong xem lời thoại và giải thích. Dùng chung giao diện với luyện Đọc (`components/ReadingClient.tsx`) và bảng `reading_attempts` (mã bài `l...`).
- **Điểm yếu theo dạng câu** (`lib/skillPick.ts`): mỗi lượt Đọc/Nghe lưu kết quả từng câu theo dạng (cột `detail` của `reading_attempts`). Dạng đúng dưới 70% (từ 4 câu) là dạng yếu; trang Tiến bộ hiện độ chính xác từng dạng và nút luyện dạng yếu nhất. Kế hoạch Hôm nay thêm một bài Đọc hoặc Nghe (xen kẽ theo ngày, đúng chặng, ưu tiên bài chưa làm và bài có dạng yếu) và một chủ đề từ vựng chưa học khi ít thẻ đến hạn.
- **Mẫu câu công sở** (`content/phrases.ts`, `/practice/phrases`): 12 tình huống × 8 câu (small talk, gọi điện, email, họp, nêu ý kiến, nhờ vả, báo sự cố, khách hàng, thuyết trình, phỏng vấn, đàm phán, góp ý), mỗi câu có ví dụ và audio. Dùng chung trang học với chủ đề từ vựng (mã `p-...`); kiểm tra nhanh chọn nghĩa rồi chọn câu tiếng Anh hợp tình huống. Trong thẻ ôn, câu dài hơn 3 từ thì tự nói rồi lật thẻ thay vì gõ lại.
- **Hội thoại nhập vai** (`content/roleplays.ts`, `/practice/roleplay`): 8 tình huống công sở (ngày đầu đi làm, báo đến muộn, gọi đồ uống, xin lùi hạn, khách phàn nàn, phỏng vấn, phản đối khéo, đàm phán). Mỗi lượt 3 lựa chọn mức hay nhất / được / chưa ổn, góp ý ngay, được chọn lại; điểm tính theo lựa chọn đầu tiên (lưu ở `reading_attempts`, mã `rp-...`). Câu đối phương và mọi lựa chọn có audio.
- **Ghép cặp nhanh** (`/practice/match`): 8 cặp từ lấy từ thẻ ôn của người học (thiếu thì từ chủ đề của chặng), tính giờ, sai cộng 3 giây, kỷ lục lưu trên máy (localStorage).
- Kế hoạch Hôm nay gợi ý một hội thoại nhập vai khi còn dư từ 8 phút.
- **Quản trị**: `/admin` cho email trong `ADMIN_EMAILS` (phân cách bằng dấu phẩy): người dùng, tỉ lệ quay lại ngày 1/7/30, phễu, bài khó nhất, câu sai nhiều nhất.
- **Ôn tập**: từ mới của bài đã qua thành thẻ; lịch kiểu SM-2 rút gọn (1 → 4 → ~10 ngày...).
- **Chuỗi ngày**: tính theo giờ Việt Nam, ngày nào có điểm là có học.

## Kết nối với Claude (MCP)

Người học hỏi Claude "hôm nay tôi học gì?", nhờ soạn bài luyện đúng lỗi hay sai, hoặc viết bài ngay trong Claude rồi lưu nhận xét về app. Phần Claude xử lý tính vào gói Claude của họ, app không cần API key.

**Cài** (Claude Desktop trên cùng máy với app): mở app → Cài đặt → **Kết nối Claude** → tải `chang-english.mcpb` → mở tệp bằng Claude → Install. App phải đang chạy thì Claude mới lấy được dữ liệu. Tệp chứa mã riêng của tài khoản; thu hồi ở cùng chỗ.

| Công cụ | Việc |
|---|---|
| `get_today_plan` | Kế hoạch hôm nay (dùng chung `lib/todayPlan.ts` với trang Hôm nay), chuỗi ngày, mục tiêu tuần |
| `get_mistakes` | Sổ lỗi: loại lỗi hay gặp, từng câu sai và đáp án |
| `get_writing_tasks` | Đề Viết hợp chặng |
| `save_writing_feedback` | Lưu bài và nhận xét vào bảng `writings`, xem ở `/practice/writing/history`. Lưu lại cùng một bài thì cập nhật, không cộng điểm hai lần |

Cách chạy: Claude Desktop mở `mcp/server.mjs` (stdin/stdout, không cần gói ngoài), tệp này gọi `POST /api/mcp` của app kèm mã kết nối. `/api/mcp` cũng là máy chủ MCP kiểu Streamable HTTP nên công cụ nào gửi được header `Authorization: Bearer <mã>` thì kết nối thẳng được. Mã chỉ lưu bản băm (bảng `claude_tokens`, tối đa 5 mã mỗi người). Muốn dùng trên claude.ai và điện thoại thì app cần địa chỉ https công khai và đăng nhập OAuth, chưa làm.

## Chưa làm trong MVP

- Mỗi chặng 15 bài (khoảng 3–4 giờ học); đề thi thử mới là bản rút gọn (~60 phút); bài kiểm tra cuối chặng bản đầy đủ 25 phút có Nói, Viết.
- Chấm phát âm chi tiết (cần dịch vụ chấm phát âm riêng). Nhận xét Nói hiện dựa trên bản ghi chữ.
- Thanh toán, hạn mức gói miễn phí (trang Gói và giá chỉ để giới thiệu).
- Nhắc qua Zalo hoặc thông báo đẩy, đăng nhập Google.
- Trang quản trị nội dung, giáo viên chấm bài.
