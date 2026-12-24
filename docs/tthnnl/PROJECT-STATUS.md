# TTHNNL — PROJECT STATUS
Cập nhật ngày 24/12/2026.

## Entry point và luồng nạp
- `index.html` liên kết sinh viên tới `phong-thuc-hanh.html` — trang thành phố 2.5D chính.
- `phong-thuc-hanh.html` nạp các module nền theo thứ tự script đồng bộ; `city.js` được đánh dấu `data-city-src` và chỉ nạp sau khi `PNLSync.start()` xác thực/khôi phục phiên.
- Từ thành phố, luồng vào VPCC/NVVP mở `hanh-trinh-nghe-luat-3d.html?entry=city`; trang này dùng `nvvp-office.js` cho phòng nghiệp vụ. `hanh-trinh-nghe-luat-legacy.html` là bản legacy riêng.
- Không thêm `async`/ `defer` tùy tiện vào script global: thứ tự khởi tạo hiện đang bảo đảm các global PNL có mặt trước khi module gọi chúng.

## Nhóm module
- Nền tảng: `account.js` (đăng nhập/đồng bộ và nạp city entry), `profile.js` (định danh nhân vật).
- Điều hướng/khung nhìn: `promenade.js` (PNLWalk), `viewport-v1.js` (PNLView), `figure-v1.js` (PNLFigure).
- Thành phố/nội thất: `city.js`, `city.css`, `indoor.js`, `life-world.js`, `cinematic-v6.js/css`, `dialogue-v1.css`.
- Nghiệp vụ/tiến độ: `practice.js`, `nvvp-daily.js`, `academy-v6.js`, `schedule-ui.js`.
- Nhân vật: `pnl-avatar.js`, `pnl-wardrobe.js`.
- VPCC/NVVP workroom route: `nvvp-office.js` và các tài nguyên office.
- Một số module/tài nguyên chuyên biệt được giữ trong repo dù không phải mọi route đều nạp chúng.

## Quan hệ phụ thuộc chính
- `PNLWalk` → `promenade.js`; `PNLView` → `viewport-v1.js`, phụ thuộc `PNLFigure` + `PNLWalk`.
- `PNLFigure` → `figure-v1.js`, dùng `PNLWardrobe` khi vẽ nhân vật.
- `PNLDaily` → `nvvp-daily.js`, gọi các dịch vụ `PNLPractice`, `PNLWardrobe`, `PNLProfile`, `PNLAcademyBank`, `PNLSync` trong các luồng nghiệp vụ.
- `PNLPractice` → `practice.js`, dùng `PNLDaily`, `PNLCinematic`, `PNLSync` trong các thao tác.
- `PNLIndoor` → `indoor.js`, dùng `PNLDaily`, `PNLWardrobe`, `PNLFigure`, `PNLCinematic`, `PNLWalk`, `PNLView`, `PNLPractice`.
- `PNLLife` → `life-world.js`, dùng `PNLDaily`, `PNLWardrobe`, `PNLFigure`, `PNLWalk`, `PNLSchedule`, `PNLView`, `PNLSync`.
- `PNLCity` → `city.js`, là entry orchestration; sử dụng profile, walk, sync, daily, figure, practice, life, cinematic, indoor, wardrobe, schedule và view.
- Đây là phụ thuộc qua global và một số chỉ được gọi lúc runtime, không phải ES module import. Giữ thứ tự nạp hiện hành cho đến khi có test dependency riêng.

## Tối ưu đã thực hiện
- Trong `account.js`: tải Firebase App trước; sau đó tải Firebase Auth và Firestore song song bằng `Promise.all`. Hai SDK compat này đều phụ thuộc Firebase App nên không chạy song song cả ba.
- Không đổi schema, quyền, Firestore rules, key lưu hoặc luồng đăng nhập.
- Không áp dụng lazy-load sâu/async/defer cho module thành phố vì các module chia sẻ nhiều global và có phụ thuộc vòng qua hàm runtime; lợi ích chưa đủ để biện minh rủi ro.

## Bước 3.2–3.3 · Đo tải và dùng lại ảnh VPCC

Bản đối chiếu `f8c343e` trên main có `account.js?v=sync02` tại thành phố. Bản thử chỉ đổi cách nạp ảnh trong `hanh-trinh-nghe-luat-3d.html`. Sáu ảnh đầu dùng cùng URL với thành phố, hai ảnh riêng vẫn nhúng trong HTML. Cả tám ảnh trùng từng byte và đúng thứ tự so với bản công khai. Khi ảnh lỗi, trang báo thiếu tạo hình và vẫn cho ra thành phố.

### Số đo ngày 24/12/2026

Chạy `python tools/measure_city.py ket-qua.jsonl` với Playwright và Chromium. Để đo bản gốc, dùng cùng công cụ trong bản sao của mốc đối chiếu. Lấy trung vị 3 lần mỗi ô trên Chromium 149 ở 1366 × 900 và 390 × 844 có cảm ứng giả lập. Cấu hình tải xuống 10 Mbit/s, độ trễ 40 ms, máy chủ cục bộ nén gzip mức 6, HTML luôn tải lại, tài nguyên khác lưu đệm 600 giây. Mỗi cặp mở mới và mở lại dùng một hồ sơ trình duyệt riêng. Cùng nhân vật NVVP thử, không gọi Firebase hay tải phông bên ngoài.

| Cảnh và bộ nhớ đệm | Máy tính trước → sau (ms) | Điện thoại giả lập trước → sau (ms) | Yêu cầu trước → sau | Byte trước → sau |
|---|---:|---:|---:|---:|
| Thành phố, trống | 1.908 → 1.867 | 1.658 → 1.678 | 34 → 34 | 1.999.989 / 1.673.825, giữ nguyên theo thiết bị |
| Thành phố, đã có | 316 → 238 | 231 → 220 | 1 → 1 | 2.465 → 2.465 |
| VPCC trực tiếp, trống | 656 → 651 | 650 → 645 | 21 → 27 | 1.323.717 → 1.322.333 |
| VPCC mở lại | 356 → 225 | 341 → 236 | 1 → 1 | 255.205 → 89.907 |
| Thành phố vào VPCC lần đầu | 623 → 485 | 573 → 443 | 10 → 10 | 669.291 → 503.993 |

Thời gian tính từ đầu điều hướng đến khung hình sau khi có nền, nhân vật và nút vào VPCC hoặc sảnh đã vẽ, đủ tám ảnh, cửa và lễ tân. Số byte tính trên thân phản hồi cùng nguồn, không gồm tiêu đề HTTP. Không suy ra tốc độ mạng thật, thời gian đăng nhập hay mức tăng tốc thành phố từ các số này. Trên Pages, HTML cũng có thể còn trong bộ nhớ đệm.

- Thành phố tải 137.538 byte JS, 22.008 CSS, 2.465 HTML và 1.837.978 ảnh trên máy tính hoặc 1.511.814 ảnh trên điện thoại. Nặng nhất là bản đồ 563.708 / 237.544 byte, `public-services.webp` 487.356 byte và bộ ba ảnh hướng đi 472.164 byte. Phần phía nam của bản đồ dùng ngay ảnh dịch vụ công.
- VPCC trực tiếp tải 99.896 byte JS, 3.536 CSS. Ảnh tách ngoài tăng từ 965.080 lên 1.128.994 byte. HTML nén giảm 165.298 byte. Từ thành phố chỉ tải thêm 70.423 byte JS, 1.583 CSS, 342.080 ảnh sảnh và HTML. Mức giảm là 24,7% khi sáu ảnh còn trong bộ nhớ đệm. Mở thẳng với bộ nhớ trống phát sinh sáu yêu cầu và gần như không đổi thời gian.
- Hàm `openPlace` trong `city.js` ưu tiên `PNLIndoor.layouts`. Giữ nhánh dự phòng và lời gọi ngược `onSpecial` cho học viện, cơ quan và dịch vụ. Bảy phim trong Daily tham chiếu sáu tệp ảnh tổng cộng 21 lần. Trình duyệt chỉ tải ảnh cần cho bản đồ khi mở trang. Giữ thứ tự Daily, Practice, Wardrobe, Indoor, Life và các khóa lưu.
- Đã kiểm tra cú pháp script, 60 lượt đo không lỗi JS hoặc lỗi tải tài nguyên nội bộ, 6 URL ảnh công khai trả HTTP 200 đúng nội dung. Hai cỡ màn hình đã qua lễ tân Linh, gặp Oanh, nhận D001, tải lại, đến máy photo, bàn giao, kiểm tra tăng đúng 5 EXP và 5 PN, tải lại và ra thành phố. Đã đối chiếu nhân vật và trang phục. Thử riêng một ảnh 404 có chủ đích cho thấy cảnh báo và cửa ra hoạt động.
- Đã chạy dựng trang và `tools/kiem_tra.py` trong bản sao cục bộ, gồm trang chủ, 12 trang học phần, 205 sơ đồ và hồ sơ ô tô 03 đủ 26 bước. `tools/check_city_rooms.py` đạt 76 mục gồm kiểm tra phòng, di chuyển, thu phóng, tương tác và cửa ra. Kết quả này chưa phải kết quả của GitHub Actions.
- Thử bằng bản sao SDK Firebase 10.12.2 trong môi trường cô lập cho thấy cả hai trang đều tải App trước, sau đó Auth và Firestore chồng thời gian. Khách dừng ở hộp thoại đăng nhập, chưa nạp mã dựng cảnh.
- Thử bằng mô hình tài khoản cục bộ đã chặn khách, phiên mất quyền và ghi đè từ phiên cũ. Chưa xác minh đăng nhập mới, thời gian chờ tài khoản và đồng bộ liên thiết bị trên PNL thật. Chờ tài khoản thử được xác nhận trước khi cập nhật main. Khi phát hành, đối chiếu lại Actions, Pages, phiên bản HTML và sáu ảnh trên trang thật. Nếu cần quay lui, hoàn nguyên thay đổi HTML của bản này, giữ nguyên các thay đổi sau đó và dữ liệu người chơi.
