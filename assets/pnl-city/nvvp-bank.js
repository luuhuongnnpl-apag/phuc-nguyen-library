const BANK=[
{id:"NV01-Q01",group:"Điều kiện giao dịch dân sự",prompt:"Các điều kiện có hiệu lực của giao dịch dân sự theo Bộ luật Dân sự là gì?",options:[
["a","Chủ thể có năng lực pháp luật dân sự, năng lực hành vi dân sự phù hợp với giao dịch được xác lập.",true,"Điểm a khoản 1 Điều 117."],
["b","Giao dịch đã được ít nhất một bên thực hiện một phần nghĩa vụ.",false,"Thực hiện nghĩa vụ không phải điều kiện có hiệu lực chung của giao dịch."],
["c","Các chủ thể tham gia giao dịch hoàn toàn tự nguyện.",true,"Điểm b khoản 1 Điều 117."],
["d","Mục đích và nội dung giao dịch không vi phạm điều cấm của luật, không trái đạo đức xã hội.",true,"Điểm c khoản 1 Điều 117."],
["e","Mọi giao dịch phải có chữ ký của người làm chứng.",false,"Không có điều kiện này đối với mọi giao dịch."],
["f","Hình thức giao dịch phải phù hợp với quy định của luật trong trường hợp luật quy định hình thức là điều kiện có hiệu lực.",true,"Khoản 2 Điều 117. Đây là điều kiện có tính bắt buộc khi luật quy định."]],basis:"Bộ luật Dân sự 2015, Điều 117."},
{id:"NV01-Q02",group:"Năng lực hành vi dân sự",prompt:"Giao dịch dân sự của người chưa đủ 15 tuổi được xác lập, thực hiện như thế nào?",options:[
["a","Người từ đủ 6 đến chưa đủ 15 tuổi được tự xác lập giao dịch phục vụ nhu cầu sinh hoạt hàng ngày phù hợp với lứa tuổi.",true,"Khoản 3 Điều 21 quy định ngoại lệ này."],
["b","Người từ đủ 6 đến chưa đủ 15 tuổi được xác lập các giao dịch khác khi có sự đồng ý của người đại diện theo pháp luật.",true,"Khoản 3 Điều 21."],
["c","Giao dịch dân sự của người chưa đủ 6 tuổi do người đại diện theo pháp luật xác lập, thực hiện.",true,"Khoản 2 Điều 21."],
["d","Người từ đủ 6 đến chưa đủ 15 tuổi được tự xác lập mọi giao dịch liên quan đến tài sản riêng.",false,"Tài sản riêng không loại trừ yêu cầu về năng lực hành vi."],
["e","Người chưa đủ 15 tuổi được tự xác lập mọi giao dịch dưới 30 triệu đồng.",false,"Điều 21 không quy định ngưỡng giá trị 30 triệu đồng."],
["f","Mọi giao dịch của người chưa đủ 15 tuổi đều phải do người đại diện theo pháp luật trực tiếp xác lập thay.",false,"Không đúng đối với giao dịch sinh hoạt phù hợp lứa tuổi và giao dịch được đồng ý của nhóm từ đủ 6 đến chưa đủ 15 tuổi."]],basis:"Bộ luật Dân sự 2015, khoản 2 và khoản 3 Điều 21."},



{id:"NV01-Q06",group:"Hình thức hợp đồng về nhà đất",prompt:"Trong sáu giao dịch sau giữa các cá nhân, giao dịch nào thuộc trường hợp pháp luật bắt buộc công chứng hoặc chứng thực hợp đồng? Không xét trường hợp ngoại lệ đặc thù.",options:[
["a","Cá nhân cho cá nhân khác thuê quyền sử dụng đất.",false,"Điểm b khoản 3 Điều 27 Luật Đất đai: công chứng, chứng thực theo yêu cầu của các bên."],
["b","Chuyển nhượng quyền sử dụng đất.",true,"Điểm a khoản 3 Điều 27 Luật Đất đai."],
["c","Hai cá nhân ký hợp đồng thuê nhà để ở.",false,"Khoản 2 Điều 164 Luật Nhà ở."],
["d","Mua bán nhà ở riêng lẻ thông thường giữa hai cá nhân.",true,"Khoản 1 Điều 164 Luật Nhà ở."],
["e","Một cá nhân cho cá nhân khác mượn nhà ở.",false,"Khoản 2 Điều 164 Luật Nhà ở."],
["f","Cá nhân tặng cho cá nhân khác quyền sử dụng đất.",true,"Điểm a khoản 3 Điều 27 Luật Đất đai."]],basis:"Điểm a, b khoản 3 Điều 27 Luật Đất đai (VBHN 44/VBHN-VPQH năm 2026); khoản 1, 2 Điều 164 Luật Nhà ở (VBHN 79/VBHN-VPQH năm 2026)."},
{id:"NV01-Q07",group:"Tài sản của vợ chồng",prompt:"Vợ chồng áp dụng chế độ tài sản theo luật định, không có việc chia tài sản trong thời kỳ hôn nhân hoặc thỏa thuận đặc biệt. Những nhận định nào là đúng khi kiểm tra việc bán tài sản?",options:[
["a","Xe ô tô mua từ thu nhập chung trong hôn nhân là tài sản riêng của người chồng vì giấy đăng ký xe chỉ ghi tên chồng.",false,"Điều 33, 34: tên trên giấy đăng ký không tự chứng minh tài sản riêng trong trường hợp này."],
["b","Căn nhà mà vợ chồng cùng mua bằng thu nhập chung là tài sản chung.",true,"Khoản 1 Điều 33."],
["c","Việc định đoạt ô tô là tài sản chung, thuộc động sản phải đăng ký quyền sở hữu, cần có sự thỏa thuận bằng văn bản của vợ chồng.",true,"Điểm b khoản 2 Điều 35."],
["d","Tài sản mà một người được thừa kế riêng trong thời kỳ hôn nhân đương nhiên trở thành tài sản chung ngay khi nhận.",false,"Khoản 1 Điều 43: tài sản được thừa kế riêng là tài sản riêng, trừ việc nhập vào tài sản chung theo quy định."],
["e","Định đoạt một máy sản xuất thuộc tài sản chung đang là nguồn tạo ra thu nhập chủ yếu của gia đình cần sự thỏa thuận bằng văn bản của vợ chồng.",true,"Điểm c khoản 2 Điều 35."],
["f","Chỉ cần một người có giấy chứng nhận đứng tên riêng là được tự định đoạt mọi bất động sản chung, không cần căn cứ khác.",false,"Điều 34 và điểm a khoản 2 Điều 35: cần kiểm tra chế độ sở hữu và thỏa thuận."]],basis:"Luật Hôn nhân và gia đình (VBHN 121/VBHN-VPQH năm 2025), Điều 33, 34, 35 và 43."},


{id:"NV01-Q10",group:"Điều kiện chuyển nhượng quyền sử dụng đất",prompt:"Khi tiếp nhận hồ sơ chuyển nhượng quyền sử dụng đất thông thường giữa hai cá nhân (không thuộc ngoại lệ về giấy chứng nhận), những điều kiện nào thuộc khoản 1 Điều 45 Luật Đất đai?",options:[
["a","Có giấy chứng nhận hợp lệ thuộc một trong các loại mà pháp luật quy định.",true,"Điểm a khoản 1 Điều 45."],
["b","Đất không có tranh chấp, hoặc tranh chấp đã được giải quyết theo quy định bằng quyết định, bản án hoặc phán quyết đã có hiệu lực pháp luật.",true,"Điểm b khoản 1 Điều 45."],
["c","Thửa đất phải có nhà ở đã đăng ký quyền sở hữu, kể cả khi chỉ chuyển nhượng quyền sử dụng đất.",false,"Khoản 1 Điều 45 không đặt điều kiện có nhà ở đối với mọi thửa đất."],
["d","Quyền sử dụng đất không bị kê biên hoặc áp dụng biện pháp khác bảo đảm thi hành án và không bị áp dụng biện pháp khẩn cấp tạm thời.",true,"Điểm c và đ khoản 1 Điều 45, gộp vào một phương án."],
["e","Đất còn trong thời hạn sử dụng.",true,"Điểm d khoản 1 Điều 45."],
["f","Người chuyển nhượng phải có quyền sử dụng thửa đất từ đủ 5 năm trước ngày ký hợp đồng.",false,"Khoản 1 Điều 45 không đặt điều kiện thời gian sở hữu tối thiểu như vậy."]],basis:"Luật Đất đai (VBHN 44/VBHN-VPQH năm 2026), khoản 1 Điều 45; các điều kiện bổ sung khác áp dụng theo từng trường hợp."}
];
const RULES={version:"3.0",passScore:3,bonusScore:5,bonusExp:10,bonusKey:"pnl-nvvp-01-preview-bonus-v2",pointsPerQuestion:1};
function isCorrect(question,chosen){const good=question.options.filter(o=>o[2]).map(o=>o[0]);return Array.isArray(chosen)&&chosen.length===good.length&&new Set(chosen).size===good.length&&good.every(x=>chosen.includes(x))}
function grade(bank,answers){return bank.reduce((sum,q)=>sum+Number(isCorrect(q,answers[q.id]||[])),0)}
function resultFor(score,claimed){return {passed:score>=RULES.passScore,perfect:score===RULES.bonusScore,awarded:score===RULES.bonusScore&&!claimed?RULES.bonusExp:0}}
