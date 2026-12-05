# Phúc Nguyên Library – Tài liệu luật học

Quy trình biên soạn và duyệt nguồn ở [Đối chiếu toàn văn](kiem-duyet/README.md).

Trang ôn tập luật học theo học phần. © Bản quyền thuộc Phúc Nguyên. Dữ liệu dùng cho mục đích học thuật, không có yếu tố thương mại.

- `index.html`: trang chính (thư viện, học phần, góp ý, quản lý mã lớp)
- `hp/`: web ôn tập của từng học phần
- `assets/`: logo và ảnh minh họa
- `lop/`: không gian quản trị (lớp, học phần, sinh viên, giảng viên, đề thi, ngân hàng câu hỏi) và trang của sinh viên
- `danh-gia/`: làm bài và quản trị Đánh giá định kỳ

## Đăng nhập bằng tài khoản (từ 27/11/2026)

Bỏ hẳn đăng nhập bằng **mã lớp**. Chỉ tài khoản mới vào được học phần:
- **Sinh viên**: ID = mã sinh viên, mật khẩu chung của lớp (tự đổi sau). Vào được các học phần gắn với lớp; lớp chưa gắn học phần thì không mở học phần nào.
- **Giảng viên**: ID + mã quản trị cấp ở `lop/#giangvien` (`pnl_gv`, `pnl_phien_gv`). Chỉ làm việc trong lớp, học phần được giao; quy tắc Firestore bản `20261127a` chặn ngoài phạm vi.
- **Quản trị**: Google `luuhuong.nnpl@gmail.com`.
Khách chỉ thấy danh mục học phần; bấm vào báo không có quyền truy cập.

## Mã lớp — đã bỏ (27/11/2026)

Đăng nhập bằng mã lớp đã bỏ hẳn; mã nguồn cũ (mã lớp, đếm lượt, kết nối GitHub bằng token) đã xóa ngày 28/11/2026. Dữ liệu `pnl_ma` trên Firestore vẫn giữ để tra cứu và có trong bản Sao lưu.

## Khuôn web học phần (thống nhất từ 29/10/2026)

- `assets/pnlib-course.js` + `assets/pnlib-course.css`: khuôn dùng chung cho mọi học phần (mẫu: Luật Dân sự).
  Mỗi trang `hp/<id>.html` chỉ chứa khối dữ liệu `<script id="pn-data" type="application/json">`.
- Chức năng: thi thử tùy chọn số câu, thời gian, mức độ (Nhận biết, Thông hiểu, Vận dụng), chương; xem lại toàn bộ bài có giải thích và căn cứ;
  lịch sử làm bài trên thiết bị; luyện tập từng câu; tình huống vận dụng (mỗi chương 3 tình huống, mỗi tình huống 4 câu ABCD nối tiếp, có đề thi gồm cả lý thuyết và tình huống); văn bản, án lệ có link; tóm tắt lý thuyết có mục lục và nút mục trước/sau;
  nút báo lỗi ở từng câu, gửi về email giảng viên qua FormSubmit (lần đầu cần bấm xác nhận trong thư FormSubmit gửi tới).
- Đã chuyển: Luật Dân sự, Luật Thương mại; khung học phần Luật Tố tụng hình sự đang được bổ sung theo đề cương 2026. Các học phần khác chuyển dần theo cùng khuôn.

## Chuẩn mind map (thống nhất từ 02/11/2026, theo mẫu Chương 2 Luật Dân sự)

- Mind map sinh từ **Tóm tắt lý thuyết** (`ly` trong `hp/<id>.html`): đủ mọi mục, tiểu mục, đúng thứ tự; tên chương trùng nhau ở trang Mind-map, sơ đồ và Tóm tắt.
- Đi sâu tới nội dung như mẫu Canva: dưới mỗi tiểu mục là các ý cụ thể (điều kiện, các loại, quyền, nghĩa vụ, thời hạn…) rút từ chính Tóm tắt; ý chi tiết nằm thành danh sách đánh số trong ô; các mục cùng cấp dàn ngang.
- Không ghi số điều luật trên sơ đồ (trừ khi số điều chính là nội dung, ví dụ danh sách tội bỏ tử hình); cơ sở pháp lý xem ở Tóm tắt lý thuyết.
- Chia tờ theo bề rộng đo thực tế để chữ không nhỏ hơn khoảng 60% khi vừa khung; tên thẻ ghi mục có trong tờ.
- Sửa nội dung: sửa Tóm tắt lý thuyết trước, rồi sinh lại mind map — không sửa tay riêng sơ đồ.

## Học phần khung chờ (thêm 02/11/2026)

Đã có mục trong danh sách học phần ("Sắp có") và trang Mind-map với khung chương theo đề cương chi tiết ("Đang biên soạn"):
Pháp luật lao động và an sinh xã hội (7 chương), Lý luận Nhà nước và Pháp luật (8 chương), Pháp luật về doanh nghiệp và thương mại, thương mại điện tử (3 chương), Xây dựng lập luận pháp lý và viết trong nghề luật (3 chương).
Luật Hiến pháp (9 chương, thêm khung chương cùng ngày). Khi biên soạn: thêm `hp/<id>.html` (gắn `src` vào COURSES) và Tóm tắt lý thuyết, rồi sinh mind map theo chuẩn ở trên.

## Cập nhật 02/11/2026 (tối)

- Bỏ mục Mind-map "Đàm phán, soạn thảo hợp đồng" (không có học phần này).
- Kỹ năng tư vấn pháp luật dân sự: có mind map 6 chương, sinh từ khung Tóm tắt lý thuyết của học phần (hiện mới có đề mục; khi Tóm tắt có nội dung thì sinh lại để đi sâu theo mẫu).
- Luật Hiến pháp: thêm khung 9 chương theo đề cương chi tiết.

## Soạn nội dung qua thư mục `noi-dung/` (từ 03/11/2026)

- Tóm tắt lý thuyết và mind map của mọi học phần sinh từ một nguồn: `noi-dung/<mã-học-phần>/chuong-NN.md` (định dạng ở `noi-dung/README.md`).
- Mỗi lần đẩy lên `main`, GitHub Actions (`.github/workflows/deploy.yml`) chạy: `tools/xay_dung.py` (dựng Tóm tắt + mind map, chỉ chương thay đổi) → `tools/kiem_tra.py` (mở thử mọi trang trên trình duyệt ảo) → chỉ khi đạt mới đăng GitHub Pages. Không đạt: web giữ bản cũ. Kết quả ghi `noi-dung/KET-QUA.md`.
- Mind map chia tờ theo bề rộng đo thực tế (tách mục rộng quá 1.500 px, gộp các mục nhỏ liền nhau tới 1.720 px).
- ChatGPT và người soạn nội dung chỉ sửa trong `noi-dung/`. `tools/xuat_noi_dung.py` xuất lại Tóm tắt đang có ra file nguồn khi cần.
- Nguồn đăng GitHub Pages: GitHub Actions (đổi 03/11/2026) — chỉ bản đã chạy thử đạt mới được đăng.

## Giao diện PND và quản trị gộp chung (14/11/2026)

Trang chủ dựng lại theo bố cục Phúc Nguyên Digital (PND): thanh trên, băng giới thiệu, cột trái **Danh mục học phần**, cột giữa (Đánh giá định kỳ → Tài liệu, giáo trình ★ → Liên kết thông dụng), cột phải **Hướng dẫn sử dụng**. Mã khung: `assets/pnl-shell.js`, `assets/pnl-shell.css`.

- **Một trang, hai vai**: đăng nhập Google bằng tài khoản quản trị → hiện nút thêm/sửa ngay trên trang và mục Quản trị ở cột trái (Mã lớp, Đánh giá định kỳ, Góp ý, Sao lưu). Sinh viên, giảng viên đăng nhập tài khoản chỉ đọc học phần được mở. Thư mục `quan-tri/` chỉ còn chuyển hướng về trang chủ.
- **Trang học phần**: 6 mục mặc định cho mọi học phần (Thi thử, Lý thuyết, Tình huống, Văn bản & án lệ, Tóm tắt lý thuyết, Mind map) + Tài liệu, giáo trình (thư mục, tài liệu). Học phần chưa có trang riêng dùng `hp/hoc-phan.html?id=…` (đọc Firestore).
- **Thêm học phần**: tên, màu, ảnh bìa, trạng thái, vị trí; danh sách chương gõ tay hoặc đọc từ đề cương chi tiết (PDF, .docx, .txt).
- **Tài liệu**: tải tệp lên Google Drive của quản trị (thư mục "PNL - Phúc Nguyên Library", quyền `drive.file`, mở chế độ ai có link được xem) hoặc dán liên kết; đánh dấu ★ để hiện ở trang chủ.
- **Tóm tắt & mind map**: soạn dàn ý từng chương trong trình soạn toàn màn hình; mind map dựng theo quy tắc `tools/xay_dung.py`.

Firestore: `pnl_hp`, `pnl_hp_ch` (đọc khi `pub == true`), `pnl_docs`, `pnl_folders`, `pnl_links` (đọc công khai), `pnl_meta/drive` (thư mục Drive); ghi: chỉ quản trị. Quy tắc: `firebase/firestore-pnl.rules`.

## Không gian quản trị thống nhất — `lop/` (16–17/11/2026, khung Azota)

Một nơi cho mọi việc quản trị: `lop/index.html` + `lop/app.js`. Vào từ nút **Quản trị** trên thanh đầu trang chủ (khi đã đăng nhập Google) hoặc mục Quản trị ở cột trái.
- Thanh trái: Trang chủ quản trị · Lớp · Học phần · Mã lớp ôn tập · Đề thi, đánh giá định kỳ · Sinh viên & tài khoản · Góp ý. Trang quản trị Đánh giá định kỳ (`danh-gia/#quan-tri`) dùng cùng màu, menu trái có nhóm "Không gian quản trị" dẫn về các mục trên; chi tiết lớp mở thẳng `danh-gia/#quan-tri/<mã>`.
- **Đăng nhập chung** ở `lop/`: sinh viên ID = mã SV + mật khẩu; giảng viên/quản trị Google.
- **Lớp**: thẻ lớp theo năm học; tạo lớp đặt **mật khẩu chung của lớp** (lưu `pnl_dg_ds/{mã}.matKhau`, chỉ quản trị đọc); nhập danh sách từ Excel APAG → tự tạo tài khoản `pnl_tk/{mssv}` với băm SHA-256 của (mssv | mật khẩu chung). Sinh viên tự đổi mật khẩu riêng; **Đặt lại** đưa về mật khẩu chung; đổi mật khẩu chung thì tài khoản còn dùng mật khẩu chung được cập nhật theo.
- **Phiên sinh viên**: trình duyệt đăng nhập ẩn danh, ghi `pnl_phien/{uid}` = {mssv, h}; quy tắc Firestore chỉ cho ghi khi `h` khớp `pnl_tk/{mssv}.pw` (băm không bao giờ đọc được từ trình duyệt khác). Sinh viên đã đăng nhập được phiên mã lớp của trang chủ để mở học phần của lớp mình.
- **Học phần**: thẻ học phần → trang quản trị theo học phần (lớp, ĐGĐK từng lớp, mã ôn tập mở học phần, nội dung); Thêm lớp / Cấp mã từ đây.
- **Góp ý** đọc `pnl_gopy`.
- Danh sách học phần tĩnh: `assets/pnl-courses.json` (sinh từ `COURSES` trong `index.html`; cập nhật lại khi đổi COURSES) + học phần thêm trên Firestore `pnl_hp`.
- Quy tắc Firestore: `firebase/firestore-pnl.rules` (khối pnl_tk, pnl_phien 17/11/2026 — phải xuất bản lại trong Firebase Console).
- `lop/lop-hoc.js` (17/11): **Điểm danh QR** (`pnl_dd` buổi với mã 6 số + hạn mở, `pnl_dd_sv` lượt có mặt — sinh viên quét QR `#dd/<buổi>/<mã>` hoặc nhập mã; GV đánh dấu tay), **Điểm chuyên cần** = 10 × có mặt / tổng buổi, sửa tay ở `pnl_cc`, xuất CSV; **Bảng tin** `pnl_tin`; **Bài tập** `pnl_bt` + bài nộp `pnl_bt_nop` (link hoặc nội dung). Quản trị ĐGĐK nhúng trong tab Kiểm tra, thi / Bảng điểm / Thống kê (iframe `danh-gia/index.html?embed=1`).
- Đợt sau: tài khoản giảng viên khác (ID = tên viết liền, chỉ thấy lớp được chia sẻ), ngân hàng câu hỏi, Kết quả học tập cho sinh viên (gộp chuyên cần + ĐGĐK).

## Điểm cho sinh viên, làm tròn, dấu tích, sửa lỗi vào bài (24/11/2026)

- **Làm tròn** (`QTA.lam05`, `lop/lop-hoc.js lam05`): phần lẻ dưới 0,5 bỏ, từ 0,5 lấy 0,5 (8,45 → 8,0; 8,69 → 8,5). Áp dụng ngay khi chấm (điểm máy, điểm GV chấm tự luận, KTTX tự tính và sửa tay) và mặc định khi xuất Excel.
- **Dấu tích** (tab Điểm danh & chuyên cần → *Cộng điểm từ ảnh/file điểm danh*): Excel/CSV tự đếm ✓/x/v/+ theo mã SV hoặc họ tên; ảnh/PDF xem bên cạnh và nhập số tích. Mỗi tích +0,5 vào điểm chuyên cần và KTTX (tối đa 10). Lưu `pnl_cc/{lớp}.tichDot`; xóa đợt = trừ lại.
- **Điểm các học phần cho sinh viên** (`lop/#sv/diem`): đọc `pnl_kq/{đợt}__{mssv}`; quy tắc chỉ cho chính sinh viên đó đọc. Bảng điểm (danh-gia, tu-luan) tự ghi `pnl_kq` mỗi khi quản trị mở, chỉ ghi phần thay đổi; điểm tạm chưa xác nhận không công bố.
- **Sửa lỗi không vào làm bài được**: trang tự luận Luật Dân sự tra danh sách theo lớp cha khi là đợt con, bắt buộc phiên tài khoản lớp và khóa mã SV theo phiên (trước đây gõ tay mã SV không đăng nhập → máy chủ từ chối, báo lỗi chung); trang Đánh giá định kỳ lấy danh sách lớp mới nhất của tài khoản, phát hiện phiên hết hạn, báo rõ khi quy tắc máy chủ cũ.
- Quy tắc: phiên bản `20261124a` (thêm `pnl_kq`) — trang quản trị hiện thanh **Cập nhật ngay**, bấm một lần.

## Dọn dẹp toàn hệ thống (28/11/2026)

Chỉ giữ bản đang chạy; bản cũ xem ở nhánh `backup-truoc-don-dep-20261128`.
- Xóa thi vấn đáp AI đã ngừng: `danh-gia/van-dap-ai.html`, `van-dap-live.js`, `quan-tri-khao-thi.*`, tài liệu cài đặt, `functions/`, `firebase.json`, `.firebaserc`, `scripts/`.
- Xóa dữ liệu, tệp cũ: `data/ma-lop.json`, `data/luat-thuong-mai-cau-hoi.json`, `exports/` (CSV Quizizz cũ), `firebase/firestore-pnl-cu-0511.rules`, khóa đáp án tự luận cũ `luat-dan-su-tu-luan-key.enc.json` (đáp án đang dùng: `luat-dan-su-tu-luan-rubric.enc.json`), ảnh mind map không còn dùng (`assets/luat-doanh-nghiep/`, `assets/luat-hinh-su/`, `assets/luat-thuong-mai/ch1–2`).
- Xóa mã chết: toàn bộ quản lý mã lớp cũ trong `index.html` và `assets/pnl-shell.js`; bộ chấm tự luận cũ 09/11 (`legalGrade`) và các hàm lớp cũ trong `danh-gia/tu-luan-luat-dan-su.html` — chỉ còn khung chấm 26/11; lớp thử dữ liệu giả và ngưỡng chấm 05/11 trong `danh-gia/index.html`.
- Sửa `tools/kiem_tra.py`: trước đây chỉ soát được thẻ `<script>` không thuộc tính; nay soát mọi khối mã của trang tự luận và kiểm tệp đáp án đang dùng.

## Sửa tại chỗ mọi học phần, một giao diện (30/11/2026)

- Mọi học phần (kể cả học phần có trang trên GitHub) sửa được ngay trên trang chủ khi đăng nhập quản trị/giảng viên học phần: **Tóm tắt & mind map** từng chương mở bản gốc (đọc `noi-dung/<id>/chuong-NN.md`, không có thì đọc khối Tóm tắt trong `hp/<id>.html`) để sửa; lưu vào `pnl_hp_ch` và **thay bản gốc** trên Mind map và Tóm tắt lý thuyết (`assets/pnlib-course.js` ghép chương đã sửa khi dựng). "Bỏ bản sửa" trả về bản gốc.
- **Sửa học phần** (tên, màu, ảnh bìa) cho mọi học phần; học phần GitHub lưu phần bổ sung `pnl_hp/{id}` kind `bo-sung`.
- **Thanh Quản trị học phần** ngay dưới thanh mục của mọi trang trong học phần: Sửa chương đang xem, Sửa học phần, Tóm tắt & mind map, Ngân hàng câu hỏi, Lớp & kiểm tra định kỳ (trang `lop/` nhúng tại chỗ bằng `?nhung=1`), Tài liệu, thư mục.

## Bài giảng — e-learning (30/11/2026)

- Mục **Bài giảng** đứng đầu mọi học phần (`assets/pnl-bg.js`, đường dẫn `#bg:<học phần>`, `#bg:<học phần>:<chương>`). Mỗi chương một bài: slide (Canva "Xem công khai"/nhúng, Google Slides, PDF Drive) + video (YouTube không công khai, Drive) + câu hỏi nhanh rút ngẫu nhiên từ câu hỏi lý thuyết của chương (trang học phần + Ngân hàng câu hỏi).
- Quản trị, giảng viên học phần soạn tại chỗ: bảng "Bài giảng theo chương" (Soạn/Sửa, Nháp/Công bố), cài đặt học phần (số câu, ngưỡng đạt %, thời gian học tối thiểu, điểm cộng mỗi bài, cộng tối đa), bảng tiến độ sinh viên.
- Sinh viên: học đủ thời gian tối thiểu mới mở câu hỏi nhanh; đạt ngưỡng = hoàn thành bài, làm lại không giới hạn. Mặc định 5 câu, đạt 80%, 5 phút, +0,25/bài, tối đa +1.
- Điểm cộng vào **Kiểm tra thường xuyên** (`danh-gia/qt-apag.js kttxLoad/kttxOf`, học phần lấy từ `hps[0]`/`hocPhan` của đợt).
- Firestore: `pnl_bg`, `pnl_bg_cfg`, `pnl_bg_kq`; quy tắc bản `20261130a` (bấm **Cập nhật ngay** ở trang Quản trị một lần).

## Vấn đáp — vòng quay câu hỏi tự ôn (01/12/2026)

- Mục **Vấn đáp** trong học phần (sau Thi thử) hiện khi `meta.vandap` của `hp/<id>.html` trỏ tới file dữ liệu. Hiện có: Luật Dân sự — `data/van-dap/luat-dan-su.json`.
- Một bộ chung toàn học phần, 10 câu/chương (6 lý thuyết + 4 tình huống), bỏ Chương 7 (yếu tố nước ngoài): 60 câu. Mỗi câu nhiều ý (tương đương 5 điểm), gợi ý trả lời xếp theo từng ý, kèm căn cứ BLDS 2015 / Luật HNGĐ 2014 có link.
- Sinh viên: chọn loại câu (tất cả / lý thuyết / tình huống), bấm Quay, bấm giờ chuẩn bị 1–5 phút, xem gợi ý, tự đánh dấu Đã thuộc / Cần ôn lại (lưu trên thiết bị; câu cần ôn được ưu tiên, không lặp câu cho tới khi quay hết bộ). Truy cập theo quyền vào học phần như các mục khác (tài khoản sinh viên đã gán lớp).
- Định dạng câu: `{"id","ch","loai":"LT"|"TH","tinh"(chỉ tình huống),"hoi":[các ý hỏi],"goi":[[gợi ý cho ý 1],[...]]}`; ghi căn cứ trong ngoặc, ví dụ `(khoản 3 Điều 21 BLDS 2015)`, để web tự gắn link.
