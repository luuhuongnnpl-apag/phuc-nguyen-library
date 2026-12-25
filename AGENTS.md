# AGENTS.md — Quy tắc kiến trúc, phân quyền và lưu dữ liệu PNL

Áp dụng cho toàn bộ Phúc Nguyên Library và mọi công việc của người phát triển, ChatGPT, Claude. Cập nhật 12/12/2026 theo chỉ đạo của chủ hệ thống: GitHub trước, Firebase chỉ khi có nhu cầu nghiệp vụ thực sự; tài liệu học tập thông thường không cần bảo mật ở cấp tệp.

## 1. Nguyên tắc bắt buộc

- GitHub là nguồn chuẩn cho mã nguồn, cấu hình tĩnh và nội dung học thuật thông thường (kể cả nội dung học phần giới hạn người xem trên giao diện PNL). GitHub Pages phân phối tệp tĩnh; GitHub Actions dựng, kiểm thử và xuất bản.
- Firebase Auth/Firestore là nơi quản lý tài khoản, quyền theo lớp/học phần, dữ liệu nghiệp vụ nhiều người dùng, dữ liệu cá nhân, dữ liệu cần đồng bộ, kết quả học tập và nội dung thực sự cần bảo vệ phía máy chủ. Không mặc định tạo collection chỉ vì một học phần có phân quyền trên giao diện.
- Tách quyền truy cập giao diện khỏi nơi lưu nội dung. Một học phần có thể giới hạn truy cập trên PNL nhưng toàn bộ bài giảng, slide, nội dung ôn tập vẫn lưu GitHub hoặc link Drive phù hợp. Không sao chép nội dung sang Firebase chỉ để khóa học phần.
- Chấp nhận cơ chế giới hạn truy cập thông thường (soft gate) cho tài liệu học tập không nhạy cảm theo chủ trương của chủ hệ thống. GitHub công khai/GitHub Pages, URL, localStorage, iframe và JavaScript không phải bảo mật chống truy cập trực tiếp: người biết URL hoặc kho mã nguồn vẫn có thể xem dữ liệu tĩnh. Không mô tả cơ chế này là bảo mật tuyệt đối hay bảo đảm độc quyền tài liệu trả phí.
- Chỉ khi có yêu cầu bảo mật thật, nghĩa vụ bảo vệ dữ liệu cá nhân, tài liệu không được phép công bố, đề thi/đáp án kín hoặc yêu cầu chống truy cập ngoài quyền, mới dùng nguồn có xác thực và kiểm tra quyền phía máy chủ. Không chỉ đưa lên Firestore rồi để read công khai. Tài liệu trả phí thông thường vẫn có thể dùng soft gate nếu chủ hệ thống chấp nhận giới hạn nêu trên; nếu cam kết độc quyền phải dùng chế độ bảo vệ thật.
- Một loại dữ liệu có một nguồn chuẩn; bản dựng, cache và bản xuất bản là dữ liệu dẫn xuất có phiên bản, không sửa độc lập ở hai nơi.
- Áp dụng cho thiết kế mới; bảo toàn tài khoản, quyền, dữ liệu và chức năng hiện có. Không tự động di chuyển/xóa dữ liệu, nới lỏng quyền nghiệp vụ hoặc bỏ tính năng sửa tại chỗ khi chưa kiểm kê, kiểm thử và có chấp thuận.

## 2. Ba chế độ phân quyền

| Chế độ | Phạm vi | Nơi lưu | Kiểm tra quyền |
|---|---|---|---|
| MỞ (open) | Danh mục, hướng dẫn, học phần mở công khai, tài liệu được công bố tự do | GitHub/Drive phù hợp | Không yêu cầu đăng nhập để đọc |
| GIỚI HẠN HỌC PHẦN (course) — mặc định cho tài liệu học phần không nhạy cảm | Bài giảng, slide, video, tóm tắt, mind map, tài liệu học tập, câu hỏi tự ôn | GitHub/Drive phù hợp | Một cổng kiểm tra quyền ở cấp học phần trên giao diện PNL; sử dụng phiên đăng nhập và danh sách học phần đã được cấp; không phân quyền lại từng chương/tệp |
| BẢO VỆ NGHIỆP VỤ (protected) | Tài khoản, danh sách SV, lớp, điểm danh, điểm, bài kiểm tra, bài nộp, đáp án kín, thông tin cá nhân, nội dung đặc biệt cần bảo mật | Firebase Auth/Firestore hoặc kho/backend có quyền thực sự | Xác thực và kiểm tra quyền phía máy chủ cho mỗi thao tác; giao diện chỉ là lớp hỗ trợ |

### 2.1. Cơ chế cấp quyền học phần thống nhất

- Giữ nguyên nguồn quyền hiện có: tài khoản sinh viên -> lớp đang học -> học phần của lớp; giảng viên -> lớp/học phần được giao; quản trị -> toàn quyền. Học phần mở công khai (hiện có Pháp luật đại cương) là ngoại lệ. Sinh viên có nhiều lớp được hợp quyền các học phần.
- Khi cần mở thêm học phần ngoài lớp, tái sử dụng cơ chế tài khoản hiện có; chỉ bổ sung quyền cấp thêm (học phần và thời hạn nếu cần) trên hồ sơ quyền được quản trị kiểm soát. Không tạo tài khoản thứ hai, không gắn quyền lên từng bài giảng/chương/tài liệu, không cấp quyền qua dữ liệu trình duyệt tự khai báo.
- Đọc/đồng bộ quyền khi đăng nhập, khôi phục phiên, đổi quyền hoặc hết hạn cache; dùng trạng thái quyền của phiên cho các lần chuyển mục học tập thông thường. Nếu không xác định được quyền hoặc phiên hết hạn, yêu cầu đăng nhập/đồng bộ lại. Đăng xuất phải xóa dữ liệu phiên; không dựa vào cache để cho phép nghiệp vụ được bảo vệ.
- Dùng chung logic kiểm tra học phần cho menu, trang học phần, bài giảng, tóm tắt, mind map, thi thử, câu hỏi, văn bản, tài liệu và các route tương ứng; tái sử dụng cổng needsCode/showGate ở index.html và cơ chế điều hướng hiện có, không tạo cổng riêng cho từng chức năng. Hạn chế truy vấn Firebase chỉ để xác định lại quyền khi đổi mục/chương.
- Không có quyền: hiển thị thông báo giới hạn học phần, đăng nhập và nút liên hệ Zalo đang cấu hình. Không mở nội dung trên giao diện bình thường. Cổng truy cập này không ngăn được đọc tệp trực tiếp trên GitHub công khai.
- Quyền xem tài liệu không đồng nghĩa quyền sửa tài liệu, không đồng nghĩa quyền xem lớp/điểm/đề thi hoặc quyền ghi nhận điểm. Giảng viên sửa đúng phạm vi, quản trị quản lý toàn hệ thống; nghiệp vụ kiểm tra quyền riêng ở máy chủ.

### 2.2. Bảo vệ nghiệp vụ

- Quyền đọc/ghi dữ liệu nghiệp vụ gắn với UID, người dùng, lớp, vai trò và thao tác thực tế. Sinh viên chỉ đọc dữ liệu thuộc mình/lớp được phép; không tự cấp quyền, sửa điểm hoặc truy cập dữ liệu cá nhân người khác. Giảng viên chỉ trong phạm vi được giao. Không mở rộng allow read/write công khai để tiết kiệm truy vấn.
- Không lưu mật khẩu, hash mật khẩu, token, khóa bí mật, dữ liệu sinh viên hoặc bảng điểm trong GitHub/Pages. Dữ liệu cần xác thực hoặc tính điểm phải được kiểm tra phía máy chủ; không dùng dữ liệu localStorage làm bằng chứng quyền hay điểm.
- Bản Firestore Security Rules được quản lý trong firebase/firestore-pnl.rules trên GitHub nhưng thực thi ở Firebase. Không đồng nhất AGENTS.md với Security Rules; không chỉnh rules nghiệp vụ nếu chỉ sửa cách phân phối nội dung tĩnh. Không ảnh hưởng PNW/PND.

## 3. Bảng phân bổ nội dung và dữ liệu

| Hạng mục | Nguồn mặc định | Điều kiện/ngoại lệ |
|---|---|---|
| HTML/CSS/JS, logo, giao diện, thông báo, nút Zalo, hướng dẫn | GitHub | Zalo chưa có số thì để đường chờ; không tạo collection |
| Danh mục học phần, tên chương, menu, bố cục mặc định, liên kết | GitHub | Cấu hình động tối thiểu nếu thực sự cần chỉnh ngay từ quản trị; không nhân đôi cả danh mục |
| Tóm tắt lý thuyết, mind map, nội dung học phần (kể cả học phần soft gate) | GitHub | Nguồn Markdown noi-dung/, bản dựng hp/ và index.html. Chỉ bảo vệ ở cấp tệp nếu có yêu cầu riêng |
| Văn bản pháp luật, án lệ, chỉ mục tìm kiếm, lược đồ liên kết | GitHub | Kiểm chứng nguồn, hiệu lực, quyền công bố; không đưa hồ sơ cá nhân vào repo |
| Câu hỏi, đáp án tự ôn, vấn đáp, tình huống | GitHub | Kể cả khi học phần giới hạn trên giao diện; đề chính thức/đáp án chấm thi kín và ngân hàng quản trị chưa công bố không vào repo công khai |
| Bài giảng, tiêu đề, ghi chú, slide, video, thứ tự chương, metadata tài liệu | GitHub; link Drive/Canva/YouTube nếu được phép | Không ghi nội dung vào pnl_bg chỉ vì học phần có quyền; chỉ dùng Firebase tạm thời khi cần soạn/sửa trực tuyến mà chưa có cơ chế xuất bản GitHub |
| Cấu hình bài giảng chỉ để hiển thị, luyện tập không tính điểm | GitHub | Không cần collection riêng |
| Ngưỡng hoàn thành, thời lượng tối thiểu, số câu, quy tắc cộng điểm KTTX đang dùng trong nghiệp vụ | Firebase (hoặc cấu hình chuẩn được backend đọc/kiểm chứng) | Giữ pnl_bg_cfg khi còn phụ thuộc tính điểm; không nhân đôi cấu hình có thể chỉnh độc lập ở GitHub |
| Trạng thái hoàn thành bài giảng tính điểm, kết quả học tập | Firebase | pnl_bg_kq; ghi kết quả cần thiết, không ghi liên tục từng giây xem video/slide; xác thực và kiểm tra điều kiện ghi |
| PDF, video, giáo trình dung lượng lớn | Drive hoặc kho tệp phù hợp | Link mở chỉ cho tài liệu được phép chia sẻ; tài liệu cần bảo vệ thì nơi lưu phải kiểm soát quyền; không nhét binary/base64 vào Firestore |
| Tài khoản, phiên, lớp, học phần được cấp, quyền bổ sung | Firebase Auth/Firestore | Một nguồn quyền thống nhất, không ghi quyền học phần trên từng tài liệu |
| Danh sách SV, điểm danh, chuyên cần, phát biểu, bảng tin lớp, bài tập/bài nộp | Firestore | Chỉ đúng người/lớp/vai trò, không xuất dữ liệu cá nhân lên Git/Pages |
| Đợt kiểm tra, đề chưa công bố, đáp án, bài làm, chấm điểm, kết quả | Firestore hoặc backend có xác thực | Kiểm tra quyền, thời gian, điều kiện mở đề và dữ liệu điểm phía máy chủ |
| Ngân hàng quản trị, nháp cần rà soát/duyệt, đề kín | Firestore | Câu tự ôn đã duyệt xuất tĩnh; không qua cổng nhập công khai đối với đề kín |
| Góp ý, yêu cầu hỗ trợ, đăng ký trả phí | Zalo/email hoặc Firebase nếu cần lưu nghiệp vụ | Liên hệ ngoài hệ thống không cần collection; lịch sử quyền nếu có lưu chung nghiệp vụ; không công khai dữ liệu cá nhân |
| Lịch sử tự ôn, cỡ chữ, bộ lọc, cột hiển thị, vị trí đọc, tiến độ cá nhân không tính điểm | localStorage/sessionStorage | Không lưu dữ liệu nhạy cảm; đồng bộ nếu thật sự có nhu cầu |
| Nhật ký và thống kê | Firestore chỉ cho sự kiện nghiệp vụ cần truy vết | Không log mỗi lần mở bài giảng, chuyển chương, mở slide hoặc tự ôn nếu không cần; thống kê tổng hợp, hạn chế tần suất và thời gian lưu |

## 4. Kiến trúc bài giảng và nội dung học phần mới

- Đối với bài giảng tạo mới, mặc định mỗi học phần có tệp nội dung tĩnh phiên bản hóa (đề xuất data/bai-giang/<hp>.json hoặc nguồn tương đương theo khuôn hiện có), gồm mã học phần, các chương, tên bài, slide/video URL, ghi chú, trạng thái xuất bản. Không đưa dữ liệu cá nhân, quyền tài khoản, token hoặc tài liệu kín vào đó.
- Luồng sinh viên: kiểm tra quyền học phần từ phiên -> tải nội dung bài giảng GitHub -> xem/ôn tập tại trình duyệt -> chỉ đọc/ghi Firebase nếu cần tiến độ đồng bộ hoặc kết quả tính điểm. Không tải lại hồ sơ quyền khi mở mỗi chương.
- Luồng biên soạn: sửa nguồn GitHub -> kiểm thử -> xuất bản. Nếu cần sửa tại chỗ mà chưa có pipeline commit an toàn, giữ cơ chế quản trị hiện hành cho phần dữ liệu cũ; không đưa token GitHub có quyền ghi vào mã frontend. Có thể thiết kế xuất bản bản tĩnh từ nháp đã duyệt, không biến bản xuất thành nguồn sửa độc lập.
- Tiếp tục quy trình noi-dung/<hp>/chuong-NN.md -> tools/xay_dung.py -> kiểm thử -> GitHub Pages. Mind map sinh từ tóm tắt; tuân thủ noi-dung/README.md.

## 5. Xử lý kiến trúc hiện có, không làm mất dữ liệu

- Bắt buộc giữ nguyên toàn bộ bài giảng đã có trước thời điểm áp dụng quy tắc (kể cả khi chỉnh sửa bài cũ): giữ nguồn lưu, cơ chế đọc/ghi, dữ liệu, quyền và kết quả hiện hành; không chuyển đổi, sao chép hàng loạt hoặc xóa nội dung cũ vì mục tiêu tối ưu. Chỉ bài giảng tạo mới áp dụng nguồn GitHub-first. Hỗ trợ song song hai nguồn theo từng bài, không theo toàn học phần; không ghi trùng một bài ở cả hai nguồn. Không thực hiện chuyển đổi hồi tố nếu không có yêu cầu riêng của chủ hệ thống.
- Các collection động cần đánh giá: pnl_hp, pnl_hp_ch, pnl_docs, pnl_folders, pnl_links, pnl_meta/layout, pnl_nh_pub, pnl_bg. Ưu tiên xuất bản tĩnh dữ liệu học thuật thông thường, kể cả học phần soft gate; giữ tính năng sửa tại chỗ đến khi có luồng thay thế an toàn.
- pnl_hp_ch và pnl_nh_pub đang ghép bản sửa lên bản gốc. Khi hợp nhất về GitHub, xuất đúng bản hiện hành (kể cả thêm/sửa/xóa), so sánh trước/sau, kiểm tra không mất nội dung và xác định cách sửa tiếp theo rồi mới ngừng đọc bản chồng. Không để bản cũ Firebase ghi đè bản mới GitHub.
- Bài giảng cũ tiếp tục đọc pnl_bg; bài giảng mới ưu tiên đọc GitHub. Khi triển khai hỗ trợ hai nguồn trong assets/pnl-bg.js, nhận diện theo từng bài (hp + chương hoặc mã bài), chống trùng, giữ khả năng sửa bài cũ trên nguồn cũ. Cấu hình cộng điểm pnl_bg_cfg và kết quả pnl_bg_kq tiếp tục phục vụ danh-gia/qt-apag.js; không thay đổi cách tính điểm hoặc làm mất kết quả. Không di chuyển pnl_bg cũ.
- Dữ liệu nghiệp vụ: giữ pnl_tk, pnl_phien, pnl_gv, pnl_phien_gv, pnl_dg_*, pnl_dd*, pnl_cc, pnl_pb*, pnl_tin, pnl_bt*, pnl_kq, pnl_bg_kq, pnl_nh, pnl_nh_de. Rà pnl_nk theo mục đích. Không bỏ dữ liệu nghiệp vụ để giảm chi phí.
- Tệp nhập lớp, điểm danh, điểm, mã truy cập, hồ sơ SV phải qua kênh riêng có phân quyền. Rà data/, bản sao lưu, lịch sử Git, gói Pages; không trung chuyển dữ liệu cá nhân qua Git công khai.
- Khi sửa rules nghiệp vụ, test khách, SV đúng/sai lớp, GV đúng/sai phạm vi, quản trị; đối chiếu bản triển khai thật, không ghi đè phần PNW/PND.

## 6. Tối ưu lượt đọc/ghi và dung lượng

- Cache tài liệu tĩnh theo phiên bản thay vì bắt no-store/Date.now() mọi lần tải; chia theo học phần/chương nếu cần. Không truy vấn Firestore theo từng SV chỉ để tải cùng nội dung bài giảng.
- Chỉ đọc dữ liệu động khi chức năng thực sự cần, lọc theo lớp/học phần/người dùng, giới hạn/phân trang. Dùng phiên và cache quyền cho giao diện học tập; không dùng cache thay quyền máy chủ đối với nghiệp vụ.
- Listener chỉ khi cần cập nhật thời gian thực (điểm danh, kiểm tra đang mở); hủy khi rời chức năng. Không tự tạo polling hoặc log tần suất cao.
- Gộp ghi phù hợp, ghi khi thay đổi, tránh ghi khi render hoặc mở trang. Không cache dữ liệu riêng của người này sang người khác; xóa trạng thái nhạy cảm khi đăng xuất.
- Đo lượt đọc/ghi, băng thông, dung lượng và độ trễ thực tế trước khi khẳng định mức tiết kiệm/chịu tải; đánh giá cả GitHub Pages, Drive, Firebase.

## 7. Vòng đời tài khoản sinh viên (định hướng quản trị, chưa triển khai tự động)

- Không xóa tài khoản chỉ vì chưa đăng nhập hoặc không sử dụng. Một mã sinh viên tương ứng một tài khoản, tái sử dụng khi sinh viên học học phần/lớp khác; không tạo tài khoản trùng.
- Khi kết thúc lớp, ưu tiên chốt điểm và chuyển lớp vào lưu trữ thay vì xóa lớp, danh sách, bài làm hay điểm. Quyền đọc tài liệu học phần và quyền xem kết quả cũ là hai việc khác nhau.
- Nếu chủ hệ thống quyết định giới hạn học phần sau khi kết thúc lớp, thiết kế riêng cơ chế hết quyền theo lớp/học phần, giữ quyền từ các lớp còn hoạt động hoặc quyền bổ sung, đồng thời bảo toàn quyền xem điểm/hồ sơ theo quy định. Hiện cờ luuTru chỉ dùng để lưu trữ/phân loại lớp; grantHomeSession vẫn cấp quyền từ lớp lưu trữ, không được coi lưu trữ là thu hồi quyền.
- Chỉ đề xuất xóa tài khoản tạo nhầm/trùng hoặc không còn căn cứ lưu giữ sau khi kiểm tra quan hệ dữ liệu và thời hạn lưu hồ sơ; không tự động xóa tài khoản hay lớp theo số ngày không hoạt động. Không lưu dữ liệu cá nhân quá thời hạn cần thiết.
- Tối ưu lượt đọc danh sách tài khoản theo lớp, phân trang, cache phù hợp, tránh đọc toàn bộ tài khoản cũ mỗi lần mở quản trị. Đo mức sử dụng thực tế trước khi quyết định dọn dữ liệu.

## 8. Quy trình bắt buộc cho mỗi yêu cầu phát triển

1. Lập danh sách toàn bộ việc cần làm, luồng dữ liệu, màn hình, tệp/collection và tiêu chí hoàn thành.
2. Phân loại chế độ MỞ / GIỚI HẠN HỌC PHẦN / BẢO VỆ NGHIỆP VỤ; xác định nguồn chuẩn, nơi xử lý, ai đọc/ghi, có cần tính điểm, đồng bộ, sửa trực tuyến không. Chỉ sử dụng Firebase nếu có lý do nghiệp vụ cụ thể.
3. Rà mã và dữ liệu hiện hành; tái sử dụng quyền/cổng học phần; không tạo collection hay rules mới cho tài liệu thông thường. Đánh giá chi phí, dữ liệu, chức năng cũ và PNW/PND.
4. Triển khai tối thiểu đúng yêu cầu; nếu chuyển dữ liệu phải sao lưu riêng, lập bảng đối chiếu, thử phạm vi nhỏ, có phương án quay lui và không xóa nguồn trước khi xác minh.
5. Test desktop/mobile, khách/đúng quyền/sai quyền, đăng nhập/đăng xuất/hết quyền, kết quả tính điểm; test đường dẫn/API trực tiếp với dữ liệu bảo vệ thật. Kiểm tra GitHub Actions, website và bản rules Firebase nếu có thay đổi.
6. Báo rõ đã sửa gì, ở đâu, commit, kết quả kiểm tra và việc chưa làm. Không báo đã lên web/đã triển khai rules nếu chưa xác nhận.
7. Theo chỉ đạo mặc định của chủ hệ thống, khi kiểm thử đạt thì cập nhật bản PNL chính thức và onweb tự động, không hỏi xác nhận lại cho từng bản. Nếu kiểm thử chưa đạt, tiếp tục sửa và kiểm thử; chưa onweb cho đến khi đạt. Báo rõ kết quả kiểm thử, commit và URL sau khi xuất bản.

Phạm vi: đây là quy tắc phát triển của PNL, không tự thay đổi dữ liệu, quyền hoặc Firestore Security Rules đang chạy. Giữ ngoại lệ Pháp luật đại cương mở công khai và Zalo đường chờ; mọi thay đổi thực tế cần thực hiện theo quy trình trên.


## 8. Chuẩn tỷ lệ nhân vật toàn dự án

- Lấy NPC lễ tân Mai tại Công ty luật Toàn Quốc làm mốc tỷ lệ thị giác dùng chung cho toàn bộ dự án, gồm thành phố, VPCC, Công ty luật, Sở Tư pháp, các phòng bên trong và địa điểm bổ sung về sau.
- Mỗi giao diện phải cân đối người chơi và NPC với bàn, ghế, quầy, cửa, cùng độ sâu phối cảnh; kiểm tra trực tiếp ở cả cảnh rộng lẫn cận cảnh. Không chỉ đổi vùng bấm hoặc nhãn để coi là đã sửa tỷ lệ hình.
- Khi giao diện khác dùng nhân vật ngồi hoặc có bố cục riêng, có thể điều chỉnh hệ số theo phối cảnh nhưng phải đối chiếu với mốc Mai và ghi rõ lý do trong bàn giao. Mọi thay đổi sau này phải giữ nhất quán chuẩn này trên toàn dự án.
