# AGENTS.md — Quy tắc phát triển và phân bổ dữ liệu PNL

Áp dụng cho toàn bộ Phúc Nguyên Library và mọi công việc của người phát triển, ChatGPT, Claude. Ngày ban hành: 12/12/2026.

## 1. Nguyên tắc bắt buộc

- GitHub là nguồn chuẩn cho mã nguồn, cấu hình tĩnh và nội dung học thuật được phép công khai. GitHub Pages phân phối tệp tĩnh; GitHub Actions dựng, kiểm thử và xuất bản.
- Firebase Auth/Firestore dùng cho nghiệp vụ nhiều người dùng, dữ liệu cần đồng bộ, dữ liệu cá nhân, dữ liệu riêng theo lớp, dữ liệu cần kiểm tra quyền ở máy chủ và nội dung quản trị cần sửa trực tuyến mà chưa có quy trình xuất bản tĩnh.
- Không mặc định tạo collection Firestore cho tính năng mới. Không dùng Firebase chỉ vì nội dung phải hiển thị trên web, có cấu trúc JSON, có nhiều chương hoặc cần tìm kiếm.
- Không coi kho GitHub công khai, GitHub Pages, URL khó đoán, localStorage, iframe, nút khóa hoặc JavaScript ẩn nội dung là biện pháp phân quyền bảo mật. Dữ liệu được phép công khai về mặt kỹ thuật mới được phân phối dưới dạng tĩnh; nội dung thực sự dành riêng/thu phí phải dùng nguồn có xác thực và kiểm tra quyền phía máy chủ. Không chỉ chuyển từ GitHub sang Firestore rồi để read công khai.
- Một loại dữ liệu có một nguồn chuẩn. Bản dựng, bản cache, bản xuất bản là dữ liệu dẫn xuất có phiên bản, không phải nguồn thứ hai để sửa độc lập.
- Ưu tiên bảo toàn dữ liệu và chức năng đang chạy. Áp dụng quy tắc này ngay cho thiết kế mới; không tự động chuyển, xóa, sửa quyền, bỏ tính năng sửa tại chỗ hoặc thay đổi quy trình nghiệp vụ cũ khi chưa kiểm kê, thử nghiệm và được chủ hệ thống chấp thuận.

## 2. Bảng quyết định nơi lưu và xử lý

| Hạng mục | Nguồn mặc định | Điều kiện/ngoại lệ |
|---|---|---|
| HTML/CSS/JS, logo, icon, giao diện, thông báo, nút Zalo, hướng dẫn sử dụng | GitHub | Liên hệ Zalo dùng cấu hình trống khi chưa có số; không tạo collection |
| Danh mục học phần, tên chương, cấu trúc menu, thứ tự mặc định, liên kết công khai | GitHub | Nếu cần quản trị sửa ngay trên web, dùng cấu hình động tối thiểu; không nhân đôi cả danh mục |
| Tóm tắt lý thuyết, mind map công khai, tài liệu học thuật do PNL được quyền công bố | GitHub | Nguồn Markdown tại noi-dung/, bản dựng trong hp/ và index.html; tài nguyên giới hạn thật dùng hệ thống bảo vệ |
| Văn bản pháp luật, án lệ, chỉ mục tìm kiếm và lược đồ liên kết công khai | GitHub | Nguồn chính thức, kiểm tra hiệu lực và quyền công bố; không lưu hồ sơ cá nhân vào kho công khai |
| Câu hỏi, đáp án tự ôn và vấn đáp được phép công khai | GitHub | Tệp nội dung có phiên bản; câu hỏi nháp chưa công bố, đề thi chính thức, đáp án chấm thi bí mật không vào kho công khai |
| Bài giảng, slide, video, cấu hình học tập | GitHub/Drive đối với nội dung công khai | Firebase cho nháp, lịch công bố, chỉnh trực tuyến, tài liệu cần quyền; tiến độ tính điểm luôn nằm trong nghiệp vụ Firebase |
| PDF, video, giáo trình và tài liệu dung lượng lớn | Google Drive hoặc kho tệp phù hợp | Link công khai chỉ cho tài liệu được phép công khai; tài liệu riêng kiểm soát quyền tại chính nơi lưu tệp; không mở ai có link nếu cần bảo mật; không nhét binary/base64 vào Firestore |
| Tài khoản, phiên, lớp, gán học phần, quyền mở rộng, hạn sử dụng | Firebase Auth/Firestore | Quyền thực sự do máy chủ kiểm tra, không tin dữ liệu quyền do trình duyệt khai báo; không lưu mật khẩu, hash mật khẩu, token, khóa bí mật trên GitHub |
| Danh sách SV, điểm danh, chuyên cần, phát biểu, bảng tin lớp, bài tập và bài nộp | Firestore | Giới hạn đúng lớp, đúng vai trò; không xuất dữ liệu cá nhân/điểm vào repo hay artifact Pages |
| Đợt kiểm tra, đề chưa công bố, đáp án, bài làm, chấm điểm, kết quả, tiến độ e-learning tính điểm | Firestore hoặc backend được xác thực | Kiểm tra điều kiện mở bài, quyền, thời gian và dữ liệu điểm phía máy chủ; không dùng client làm nguồn tin cậy duy nhất |
| Ngân hàng câu hỏi quản trị, bản nháp, rà soát, duyệt, đề kín | Firestore | Bản công khai đã duyệt mới được phép xuất tĩnh; kho kín không qua cổng nhập Markdown/JSON công khai |
| Góp ý, yêu cầu hỗ trợ, đăng ký trả phí, lịch sử cấp quyền | Firestore hoặc dịch vụ nghiệp vụ phù hợp nếu cần theo dõi | Nếu chỉ liên hệ Zalo/email ngoài hệ thống, không cần collection; không công khai nội dung góp ý hoặc thông tin liên hệ người dùng |
| Lịch sử tự ôn, cỡ chữ, bộ lọc, cột điểm danh đang hiển thị, vị trí đọc, tùy chọn cá nhân | localStorage/sessionStorage | Chỉ dữ liệu không nhạy cảm, không dùng làm chứng cứ nghiệp vụ/quyền/điểm; dữ liệu cần đồng bộ hoặc tính điểm lưu phía máy chủ |
| Nhật ký và thống kê | Firestore chỉ cho sự kiện nghiệp vụ cần truy vết; thống kê công khai dùng số liệu tổng hợp | Không ghi từng lần mở tab, chuyển chương hoặc thao tác tự ôn nếu không có mục đích nghiệp vụ. Quy định thời gian lưu, giới hạn tần suất, quyền đọc |

## 3. Xử lý kiến trúc hiện có

- Nội dung công khai: duy trì quy trình noi-dung/<hp>/chuong-NN.md -> tools/xay_dung.py -> kiểm thử -> GitHub Pages. Mind map sinh từ tóm tắt, không sửa hai nguồn độc lập. Tuân thủ noi-dung/README.md khi biên soạn.
- Các lớp động đang có: pnl_hp, pnl_hp_ch, pnl_docs, pnl_folders, pnl_links, pnl_meta/layout, pnl_nh_pub, pnl_bg, pnl_bg_cfg. Không xóa, đổi quyền hoặc đưa cả kho sang GitHub. Trước tiên xác định công khai/riêng tư, nhu cầu sửa tại chỗ và quan hệ phụ thuộc. Chỉ đề xuất xuất bản tĩnh những phần đã duyệt, thực sự công khai và ít thay đổi.
- pnl_hp_ch và pnl_nh_pub đang được dùng để ghép bản sửa trên web. Nếu hợp nhất bản công khai về GitHub, phải xuất đúng bản hiện hành (kể cả nội dung thêm, sửa, xóa), so sánh dữ liệu trước/sau, kiểm tra không mất nội dung, xác định cách sửa tiếp theo, rồi mới ngừng đọc bản chồng. Không để bản Firestore cũ ghi đè nội dung GitHub mới.
- Dữ liệu nghiệp vụ: giữ các nhóm pnl_tk, pnl_phien, pnl_gv, pnl_phien_gv, pnl_dg_*, pnl_dd*, pnl_cc, pnl_pb*, pnl_tin, pnl_bt*, pnl_kq, pnl_bg_kq, pnl_nh, pnl_nh_de. Nhật ký pnl_nk rà theo mục đích sử dụng. Không bỏ dữ liệu đang phục vụ lớp/điểm/kiểm tra chỉ để giảm chi phí.
- Dữ liệu nhập lớp, điểm danh, điểm, mã truy cập và hồ sơ sinh viên phải qua giao diện quản trị/kênh riêng có phân quyền; không sử dụng tệp lệnh công khai trên Git để trung chuyển dữ liệu cá nhân. Rà cả thư mục data/, tệp nguồn, bản sao lưu, lịch sử Git và gói Pages trước khi xuất bản.
- Các tệp cấu hình bảo mật như firebase/firestore-pnl.rules được quản lý phiên bản trong GitHub, nhưng thực thi trên Firebase. Thay đổi quy tắc cần test các vai trò khách, sinh viên đúng/sai lớp, giảng viên đúng/sai phạm vi, quản trị; đối chiếu phiên bản triển khai thật. Không được ghi đè phần dùng chung của PNW/PND. Không nhầm tài liệu AGENTS.md với Firestore Security Rules.

## 4. Tối ưu lượt đọc/ghi và dung lượng

- Tệp công khai tải từ GitHub Pages, chia theo học phần/chương khi cần; cache theo phiên bản nội dung thay vì buộc no-store/Date.now() cho mọi lần tải. Không truy vấn Firestore theo từng sinh viên chỉ để tải nội dung giống nhau.
- Chỉ tải dữ liệu động khi trang hoặc chức năng cần. Truy vấn có điều kiện theo lớp/học phần/người dùng, có giới hạn/phân trang; không đọc toàn bộ collection khi không cần.
- Listener thời gian thực chỉ dùng khi có yêu cầu thực tế như điểm danh đang mở hoặc bài kiểm tra; hủy khi rời chức năng. Không tự tạo polling hoặc ghi log tần suất cao.
- Gộp ghi phù hợp, ghi khi có thay đổi, không ghi lặp khi render. Không cache dữ liệu riêng của người này sang người khác; xóa trạng thái nhạy cảm khi đăng xuất. Thiết kế giới hạn lưu trữ và lịch xóa dữ liệu phù hợp mục đích.
- Đo lượt đọc/ghi, băng thông, dung lượng và độ trễ thực tế trước khi khẳng định chịu tải hoặc tiết kiệm bao nhiêu; đánh giá cả GitHub Pages, Drive và Firebase, không chuyển gánh nặng sang nền tảng khác vô điều kiện.

## 5. Quy trình bắt buộc với mỗi yêu cầu phát triển

1. Liệt kê toàn bộ việc cần làm, luồng dữ liệu, màn hình, tệp/collection liên quan và tiêu chí hoàn thành trước khi sửa.
2. Xác định dữ liệu công khai hay riêng, cố định hay động, ai được đọc/ghi, có cần đồng bộ, tính điểm hoặc chỉnh tại chỗ không. Ghi rõ nguồn chuẩn, nơi xử lý và lý do nếu phải dùng Firebase.
3. Rà mã và dữ liệu hiện hành; ưu tiên tái sử dụng. Chỉ tạo collection mới hoặc sửa security rules khi nghiệp vụ thật sự cần; đánh giá ảnh hưởng chi phí, quyền, dữ liệu cũ và PNW/PND.
4. Triển khai tối thiểu đúng yêu cầu; nếu chuyển dữ liệu phải sao lưu riêng, lập bảng đối chiếu, thử trên phạm vi nhỏ, có phương án quay lui và không xóa nguồn cũ trước khi xác minh.
5. Kiểm tra nội dung, giao diện desktop/mobile, đường dẫn, trạng thái khách/đúng quyền/sai quyền; kiểm tra trực tiếp tài nguyên qua URL/API nếu yêu cầu bảo mật thật; kiểm tra GitHub Actions và website sau xuất bản. Kiểm tra rules trên Firebase khi có thay đổi.
6. Báo cáo rõ đã sửa gì, ở đâu, commit, kết quả kiểm tra, việc chưa làm và phần còn cần phê duyệt. Không báo đã lên web hoặc đã triển khai rules nếu chưa xác nhận.

## 6. Phạm vi áp dụng trước mắt

- Mọi tính năng/nội dung mới: GitHub trước nếu công khai, tĩnh; Firebase chỉ khi có lý do theo bảng trên.
- Tính năng Zalo hiện tại: giữ đường chờ trong GitHub, không thêm Firebase. Nếu sau này cần cấp quyền trả phí thực sự, thiết kế quyền phía máy chủ và kho nội dung được bảo vệ trước khi mở bán; không chỉ thêm trường quyền trên giao diện.
- Pháp luật đại cương đang mở công khai và quyền của các lớp hiện có được giữ nguyên cho đến khi có quyết định riêng.
- Bộ quy tắc này định hướng phát triển, không tự thay đổi dữ liệu, phân quyền, chính sách thương mại hay bản triển khai Firestore hiện hành.
