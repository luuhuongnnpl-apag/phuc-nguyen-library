# TTHNNL — PROJECT STATUS
Cập nhật ngày 26/12/2026 · Vận hành TTHNNL và kiểm tra sau xuất bản.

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

## Bước 3 — Thành phố và VPCC

- Bước 3.1 đã xác nhận bản `sync02` trên trang thành phố sau Actions #554. Trang VPCC nay dùng cùng URL cho account, nvvp-daily, pnl-wardrobe và cinematic-v6 với thành phố. Chỉ thay bốn tham số phiên bản trong HTML. Khi cập nhật một tệp chung, kiểm tra cả hai trang.
- Đo tại máy thử với Chromium 149, máy chủ HTTP cục bộ, HTML không lưu cache, tài nguyên tĩnh lưu 600 giây, không nén. Hồ sơ NVVP giả lập, không tính Firebase, font ngoài hoặc độ trễ Internet. Mốc gốc `885012a`. Mỗi trường hợp 3 lần trước và 3 lần sau. 390 px là mô phỏng điện thoại.
- Bảng ghi trung vị trước sửa. Thời gian đo tới khung hình đầu có nút đích VPCC hoặc cửa phòng hiển thị và không bị vô hiệu hóa. Số yêu cầu qua mạng tính cả HTML, bỏ lượt lấy từ cache.

| Trang | Rộng | Yêu cầu lần đầu / lặp lại | Byte nội dung lần đầu / lặp lại | Thời gian lần đầu / lặp lại (ms) |
|---|---:|---:|---:|---:|
| Thành phố | 1366 | 34 / 1 | 2 342 915 / 6 458 | 328 / 147 |
| Thành phố | 390 | 34 / 1 | 2 016 751 / 6 458 | 491 / 264 |
| VPCC | 1366 | 21 / 1 | 1 670 313 / 391 874 | 483 / 332 |
| VPCC | 390 | 21 / 1 | 1 670 313 / 391 874 | 504 / 294 |

**Chuyển từ thành phố đã có cache sang VPCC lần đầu** giảm từ 9 xuống 5 yêu cầu, từ 168 041 xuống 57 167 byte JS trong cả 6 cặp đo. Tổng nội dung từ 906 975 xuống 796 099 byte. Trung vị hiển thị 580 → 307 ms ở 1366 px và 374 → 367 ms ở 390 px. Thời gian dao động lớn, chỉ kết luận giảm tải trùng. Mở trực tiếp từng trang với cache trống không giảm số yêu cầu.

**Rà soát phụ thuộc.** Giữ thứ tự khởi tạo Daily và Wardrobe trước Indoor, giữ quan hệ gọi qua lại Practice và Daily. Mã dự phòng quán cà phê trong city.js có thể trùng luồng Indoor, cần kiểm tra đường gọi trước khi loại bỏ. Trước Bước 4, viewport-v1.css dùng ảnh public-services.webp (487 356 byte) trên bản đồ. Nền phòng VPCC được nạp khi vào phòng. Có thể khảo sát tách dữ liệu bài học trong academy-v6.js khi mở lớp nếu có kiểm thử lần đầu vào học. Chưa đủ bằng chứng để xóa tài nguyên hoặc hoãn nạp toàn bộ module.

**Kiểm thử cục bộ.** 1366 và 390 px đi từ thành phố vào ngân hàng, trở về, vào VPCC, gặp Oanh, photo, bàn giao và tải lại. Giữ trạng thái hoàn thành, 5 EXP và 5 005 PN. Mô phỏng Auth và Firestore với hai phiên độc lập đã kiểm tra khách, sai định danh, từ chối quyền đọc, lưu và khôi phục nhân vật, chặn ghi đè bản mới. Đăng nhập mới và đồng bộ trên hai thiết bị thật vẫn cần kiểm chứng.

## Bước 4 — Bản đồ, Bệnh viện và Cơ quan công an

- Tách ba vùng từ public-services.webp (1672 × 941). Giữ nguyên số điểm ảnh mỗi vùng, mã hóa lại WebP. Tọa độ gốc (x, y, rộng, cao) và chất lượng mã hóa lần lượt là đường phố (0, 464, 1672, 477) Q90, bệnh viện (0, 0, 836, 472) Q90 và công an (836, 0, 836, 472) Q92.
- viewport-v1.css chỉ dùng public-street-v1.webp trên bản đồ. indoor.js nạp public-hospital-v1.webp hoặc public-police-v1.webp khi mở phòng. Ảnh mờ phía sau dùng nội thất của chính phòng đó. Giữ public-services.webp để khôi phục khi tải nền phòng lỗi. Tham số phiên bản hai tệp là city31.
- Kiểm thử cục bộ trên Chromium 149 với NVVP giả lập, mỗi kích thước 1366 × 900 và 390 × 844 chạy 3 lần trước và 3 lần sau. Cùng cấu hình HTTP với Bước 3. Dung lượng ảnh lúc mở thành phố giảm 153 370 byte. Tổng nội dung ban đầu giảm từ 2 342 915 xuống 2 190 176 byte trên máy tính, từ 2 016 751 xuống 1 864 012 byte khi mô phỏng điện thoại.
- Mỗi phòng phát sinh một yêu cầu ảnh lần đầu. Hai nền lần lượt 66 360 và 78 470 byte. Sau khi vào cả hai phòng, tổng nội dung giảm 7 909 byte so với trước. Quay lại dùng cache. Không suy ra mức giảm thời gian trên mạng thật.
- Đã đối chiếu vị trí nhân vật, nút tương tác, khung cảnh, vào/ra, đối thoại, zoom, đổi hướng màn hình, tải dự phòng khi chặn ảnh phòng và hồi quy VPCC photo. Không đổi dữ liệu lưu hoặc luồng đồng bộ.

## Bước 5 — Mua sắm, siêu thị và dịch vụ

- `indoor.js?v=city32` dùng 15 ảnh `life-<mã phòng>-v1.webp` theo thứ tự district. Năm tầng trung tâm mua sắm, hai tầng siêu thị, quán cà phê, rạp chiếu phim, bưu điện, nhà thuốc, thư viện, phòng tập, trường học và trạm xăng. Mỗi ảnh chỉ được yêu cầu khi mở đúng phòng. Giữ 4 tệp life27 làm dự phòng khi tải lỗi.
- Nguồn 1672 × 941, riêng life27-1 cao 940. Vùng trái bắt đầu tại x=0, rộng 836, vùng phải x=832, rộng 840. Hàng trên bắt đầu tại y=0, cao 472 (470 nếu nguồn cao 940), hàng dưới từ y=464 tới hết. Không đổi độ phân giải phần hiển thị. WebP Q86 cho 3 tệp nguồn đầu, Q88 cho tệp cuối. Phần nền mờ ngoài khung dùng ảnh của phòng đang mở.
- Chromium 149 cục bộ, 1366 × 900 và mô phỏng cảm ứng 390 × 844. Mỗi kích thước thử 2 thứ tự ghé, bộ nhớ đệm ban đầu trống, đối chiếu 66 lượt trước và sau trên mốc 4b5912a. Số liệu dưới đây chỉ tính byte nội dung ảnh nền theo tuyến, chưa tính chi phí HTTP hoặc thời gian mạng.

| Tuyến | Trước | Sau | Mức giảm |
|---|---:|---:|---:|
| Tầng 1 trung tâm mua sắm | 356 986 | 85 430 | 76,1% |
| Cả 5 tầng trung tâm mua sắm | 781 254 | 446 262 | 42,9% |
| Tầng 1 siêu thị | 424 268 | 108 526 | 74,4% |
| Cả 2 tầng siêu thị | 424 268 | 209 044 | 50,7% |
| Cả 15 cảnh | 1 539 420 | 1 376 144 | 10,6% |

- Đổi lại, đi hết 15 cảnh cần 15 yêu cầu ảnh thay vì 4. Không tải lại ảnh khi quay về tầng đã mở trong phiên thử. Không thay đổi tải nền lúc vừa vào thành phố.
- Đã kiểm tra vị trí nhân vật và NPC, nền phủ kín, chuyển tầng, thử đồ, mang giỏ hàng qua tầng khác, thanh toán và tải lại, mở dự phòng khi chặn tệp mới, hồi quy nhiệm vụ photo tại VPCC. Tài khoản và đồng bộ dùng dữ liệu thử. Không sửa khóa lưu, nghiệp vụ, điểm hay tỷ lệ nhân vật.

## Bước 6 — Nhân vật, chuyển động và NPC (25/12/2026)

- Hai trang dùng chung `figure-v1.js` và `pnl-wardrobe.js` phiên bản `render6`. Chỉ giữ một bộ hình gần nhất theo mẫu nhân vật, trang phục và kiểu tóc. Mỗi nhân vật đang di chuyển dùng lại canvas của mình. Đổi hướng hoặc thay đồ hủy khung vẽ cũ. `indoor.js?v=city33` chỉ đặt bộ hẹn giờ cho phòng có NPC đi theo lộ trình.
- Đối chiếu với `7e826e2` trên Chromium 149 cục bộ, màn hình 1366 × 900 và mô phỏng cảm ứng 390 × 844. Sau khi nhân vật hiện đầy đủ ở thành phố, giữ nguyên ngoại hình và đi hai vòng theo tuyến trung tâm mua sắm tầng 1 → tầng 5 → tầng 1 → thành phố → quán cà phê → thành phố. Đếm lệnh tạo canvas, đọc điểm ảnh và xuất PNG trong 12 lần chuyển cảnh. Kết quả giống nhau ở hai kích thước.

| Phép đo | Trước | Sau |
|---|---:|---:|
| Canvas tạo mới khi chuyển cảnh | 228 | 0 |
| Lần đọc dữ liệu điểm ảnh | 88 | 0 |
| Lần xuất PNG | 16 | 0 |
| Bộ hẹn giờ 3 giây trong quán cà phê | 1 | 0 |
| Canvas tạo mới trong 8 lượt đi sau đó, gồm cả chuẩn bị hình | 20 | 13 |

- Mức giảm chỉ áp dụng cho tuyến thử khi đã tải hình. Không suy ra mức giảm RAM hay mức tăng FPS toàn trò chơi.
- 24 khung hình đi bộ ở 4 hướng và 30 ảnh của 15 cảnh trùng khớp trước và sau. Đối chiếu 66 lượt ghé phòng, vị trí nhân vật và NPC không đổi. Toàn cảnh và cận cảnh lễ tân Mai, Bệnh viện và Công an khớp 6 ảnh gốc.
- Đã thử đổi hướng nhanh, đổi tóc và trang phục, giảm chuyển động, gặp NPC đang đi, mua hàng qua tầng, tải lại và nhiệm vụ photo VPCC (+5 EXP, +5 PN). Đã kiểm tra khôi phục và chặn ghi đè khi có xung đột bằng hai phiên mô phỏng. Chưa xác minh đồng bộ tài khoản thật trên hai thiết bị. Giữ nguyên dữ liệu, tiến độ, nghiệp vụ và tỷ lệ.

## Bước 7–9 · 25/12/2026

- Bước 7. Hai trang dùng `account.js?v=sync03`. Khi trở lại tab không còn ghi dở, đọc phiên bản trên máy chủ một lần. Nếu bản lưu đã thay đổi, yêu cầu tải lại. Giao dịch vẫn chặn ghi đè khi có thay đổi đang chờ. Không đổi khóa, cấu trúc dữ liệu hay quyền. Không kiểm tra định kỳ.
- Bước 8. `city.js?v=city31` thu dọn cảnh ở một nơi, bỏ lệnh thoát và thao tác từ phòng cũ. Trước sửa, gọi lại lệnh thoát tầng mua sắm khi đã ở quán cà phê làm mất cảnh và lưu nhầm vị trí. Sau sửa cả hai kích thước màn hình đều giữ đúng quán cà phê.
- Bước 9. `tools/kiem_tra.py` chạy thêm `tools/check_city_sync.py` trước khi đăng. Hai phiên Chromium biệt lập, 1366 và 390 px, mô phỏng Auth và Firestore trong bộ nhớ, không gửi dữ liệu ra ngoài. Đã thử tạo và khôi phục nhân vật, đối chiếu EXP/PN, trả về tab cũ, chặn ghi đè và lệnh thoát muộn. Kiểm tra cục bộ VPCC photo và tải lại đều đạt.
- Còn VERIFY đăng nhập và đồng bộ trên hai thiết bị vật lý cùng tài khoản thử. Không dùng tài khoản sinh viên để thử ghi.

## Bước 10–15 · 26/12/2026

- Hộp việc #105 đã nhận Issue #106 và bình luận. Agent đã ghi mẫu giao việc tại `1ea440c` và kiểm tra lượt #582. Giới hạn hai lần sửa khi lỗi thuộc chính yêu cầu. Chưa cố ý gây lỗi trên main để thử vòng sửa.
- Quy trình xuất bản đối chiếu mã phiên bản và nội dung 8 tệp công khai. Nếu phiên bản khớp nhưng cùng một tệp sai hoặc thiếu liên tiếp cuối đợt thử, chỉ khôi phục gói Pages đạt gần nhất khi còn tệp sao lưu, đúng SHA và main chưa thay đổi. Gói được giữ 7 ngày. Khi mất kết nối hoặc chưa xác nhận đúng phiên bản, báo lỗi thay vì thay bản web. Không khôi phục dữ liệu tài khoản. Đã mô phỏng lựa chọn gói và kiểm tra lỗi, chưa thay bản sản xuất bằng bản cũ.
- Đã thử nhập 3 hồ sơ tạm theo các tuyến, chặn 10 đầu vào lỗi. Đã kiểm tra cục bộ 17 hồ sơ hiện hành ở 1366 và 390 px, chặn nhận hai hồ sơ và mở lại nhiệm vụ Hạ 11. Không thêm nhiệm vụ giả lên web. Không thay đổi EXP/PN.
- Bảng tổng hợp nằm trong Summary của từng lượt Actions. Số liệu là kết quả vận hành kỹ thuật, chưa bao gồm số người chơi hay chi phí token. Cách giao việc và nhập hồ sơ ở README.
