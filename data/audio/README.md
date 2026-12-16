# Audio Library — giai đoạn 1

- Trang chủ: `#audio-library`; học phần: `#aud:<id-hoc-phan>`. Mục Bài nghe có trong menu học phần desktop/mobile.
- Dùng trình phát HTMLAudio native, tốc độ 0,75–2×, tua 15 giây, Media Session nếu trình duyệt hỗ trợ. Tiến độ tự học lưu localStorage theo tài khoản/thiết bị và mã phiên bản audio, không tính điểm, không ghi Firestore.
- Demo MP3 2,8 giây chỉ để kiểm tra kỹ thuật; tạo bằng giọng máy eSpeak tiếng Việt (nội dung chào mừng), không phải bài giảng. Chưa có bài giảng chính thức.
- Quản trị có thể xem trước tệp âm thanh trên máy hoặc URL HTTPS trực tiếp; xem trước không tải tệp lên hay xuất bản.
- Xuất bản: chuẩn bị file MP3/M4A đã duyệt, dùng kho file được phép chia sẻ có HTTPS, hỗ trợ Content-Type âm thanh, HTTP Range và link trực tiếp. Có thể để file demo/nội dung nhỏ công khai trong GitHub, không để hàng loạt sách nói dung lượng lớn trong repo. Không dùng link xem trang Drive làm URL audio.
- Thêm một mục vào `data/audio/catalog.json`, ví dụ (thay URL, tên, mã và thời lượng bằng dữ liệu thật):

```json
{
  "id": "dat-dai-tai-chinh-01",
  "course": "luat-dat-dai",
  "chapter": 1,
  "order": 1,
  "title": "Khái quát chế độ tài chính về đất đai",
  "kind": "lesson",
  "url": "https://example.invalid/audio/01.mp3",
  "duration": 480,
  "version": "1",
  "access": "course",
  "published": true
}
```

kind: lesson/book/podcast. id duy nhất, course trùng mã học phần, duration tính theo giây, chapter là số chương đúng học liệu. Tăng version khi thay file/nội dung. Chỉ published=true mới hiện. Tài liệu hạn chế học phần dùng cổng PNL hiện hành (soft gate); URL GitHub/kho công khai không bảo mật cấp tệp. Không công bố nội dung bí mật, dữ liệu cá nhân hoặc sách không được phép chuyển thể. Tài liệu cần bảo vệ thật phải có backend kiểm tra quyền, không dùng schema giai đoạn 1.

Kiểm thử thực tế: mở trang chủ, mục Sách nói; khách chỉ xem danh mục và nghe demo; vào học phần hạn chế phải qua gate. Đăng nhập đúng quyền mở Bài nghe; thử MP3, tua, đổi tốc độ, tải lại, đổi tài khoản, mobile và khóa màn hình. Trình duyệt/OS quyết định phát nền; Media Session không bảo đảm chạy khi hệ điều hành tạm dừng ứng dụng. Chưa triển khai đồng bộ thiết bị, tạo TTS, thống kê, lưu trữ audio bảo vệ thật, upload trực tiếp lên kho hoặc cộng điểm.

## Giai đoạn 2 — quy trình sản xuất, kiểm duyệt

- Trong học phần → Bài nghe, giảng viên/quản trị có quyền sửa học phần sẽ thấy Biên soạn bài nghe. Chọn chương, lấy Markdown GitHub, sao chép yêu cầu AI, dán/sửa kịch bản, nghe thử giọng Việt của thiết bị nếu có, tải JSON nháp. Không nhập khóa API ở trình duyệt.
- Chương 3 Luật Đất đai có kịch bản thí điểm do AI soạn: `audio-workbench/pilot/dat-dai-tai-chinh.txt`. Đây là bản nháp, không phải học liệu được duyệt; cần rà soát căn cứ pháp lý và đối chiếu bản sửa trực tuyến chưa hợp nhất (nếu có). Không tự đưa vào danh mục xuất bản.
- Workflow `PNL Audio - tạo bản nghe thử` tạo MP3 eSpeak-NG tiếng Việt và JSON trong artifact GitHub Actions. Không ghi vào catalog, không xuất bản website. Giọng máy chỉ để kiểm thử, không phải giọng chất lượng sách nói.
- Quy trình CLI (Python 3.10+, espeak-ng, ffmpeg/ffprobe). Từ thư mục repo:
  1. `python3 tools/audio_pipeline.py prepare --course luat-dat-dai --chapter 3 --id dat-dai-tai-chinh-01 --title "Khái quát chế độ tài chính về đất đai" --script audio-workbench/pilot/dat-dai-tai-chinh.txt --out draft.json` (hoặc dùng JSON tải từ PNL).
  2. Có thể thay `--script ...` bằng `--ai` để tự động tạo kịch bản qua OpenAI Responses API; chỉ khi người vận hành chủ động cấu hình OPENAI_API_KEY và PNL_AUDIO_LLM_MODEL phía máy chủ/terminal. Chưa cấu hình khóa, không phát sinh chi phí API mặc định. Chỉ dùng tài liệu được phép gửi tới nhà cung cấp.
  3. Giảng viên chỉnh sửa script trong JSON và đọc lại nguồn; chạy `python3 tools/audio_pipeline.py approve --draft draft.json --reviewer "Tên người duyệt thực tế" --out approved.json`. Không dùng tên người khác; thao tác cần do người có quyền commit thực hiện. Hash đảm bảo thay đổi nguồn hoặc kịch bản làm mất hiệu lực duyệt.
  4. `python3 tools/audio_pipeline.py render --draft approved.json --out episode.mp3`. Muốn nghe thử trước khi duyệt dùng `--preview` (không thể xuất bản). Để có giọng tự nhiên hơn, dùng `--import-mp3 /duong-dan/file.mp3` với file đã được sản xuất hợp pháp từ đúng kịch bản; phải nghe đối chiếu thủ công. Engine mặc định eSpeak miễn phí, không gọi dịch vụ trả phí. Không nhúng khóa API.
  5. Sau khi nghe duyệt file MP3, chạy `python3 tools/audio_pipeline.py publish --draft approved.json --mp3 episode.mp3 --confirm-audio-review`, rồi kiểm tra diff và commit. Lệnh chỉ tạo file và cập nhật catalog trong working tree, không tự đẩy GitHub. Bản nghe thử hoặc bản có hash khác bị từ chối. Tệp nhỏ tối đa 8 MiB; thư viện lớn cần kho object riêng. Không đưa tài liệu bí mật vào kho công khai.
- Kiểm thử đơn vị: `python3 tools/kiem_tra_audio.py`. Tính năng không sửa dữ liệu lớp/điểm hoặc Firestore. Chưa có server nhận upload hay nút xuất bản trực tiếp. Không có cơ chế tự xác thực danh tính người duyệt trong CLI; quyền commit và quy trình kiểm duyệt của quản trị là lớp bảo đảm.

## Giai đoạn 3–4: kiểm định và mở rộng
- Thư viện cá nhân: tìm kiếm không dấu, lọc loại học liệu, yêu thích, đang nghe, đã nghe xong; lưu tiến độ/yêu thích/dấu thời gian/tốc độ trên thiết bị theo tài khoản. Hẹn dừng 15/30/45/60 phút; OS có thể trì hoãn timer nếu đình chỉ tab. Không đồng bộ giữa thiết bị.
- CLI `prepare --kind lesson|book|podcast --rights-note "Căn cứ quyền..."`; quyền chuyển thể/công bố bắt buộc cho sách nói, podcast. AI tự động của CLI chỉ hỗ trợ bài giảng; các loại khác dùng kịch bản đã rà soát. Có thể nhập MP3 hợp pháp. Bản lời tạo cùng khi xuất bản; `publish --cues file.json` chỉ dùng mốc thời gian thực đã kiểm duyệt, dạng [{"start":0,"text":"..."}]. Không bịa mốc.
- `audio_pipeline.py audit` sinh data/audio/status.json trước khi xuất bản Pages, kiểm tra hash nguồn, MP3, bản lời, version. Bài cũ/thiếu dữ liệu bị ẩn cho người học, quản trị thấy danh sách cần duyệt. Kiểm tra nguồn GitHub, không tự biết luật bên ngoài hoặc sửa Firestore chưa hợp nhất. Tệp ở kho ngoài chưa được xác minh không công bố.
- Ghi thống kê sau 10 giây nghe nội dung chính thức qua PNLTraffic sẵn có, phạm vi audio-all, audio-lesson/book/podcast, audio-hp-<course>. Không ghi demo/nháp, không đếm mỗi giây, giữ rules hiện hành. Tổng hợp quản trị cần đọc qua cơ chế thống kê hiện có. Không phải số người duy nhất.
- Kiểm thử trình duyệt sử dụng phản hồi danh mục giả lập chỉ trong môi trường test, không phát hành học liệu giả. Các mục chưa kiểm duyệt không vào catalog thực.
