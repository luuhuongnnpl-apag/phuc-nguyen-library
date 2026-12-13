import pathlib
import tempfile
import xay_dung as x
sample = """# Chương 1. Nhà nước
I. Khái niệm
1. Đặc điểm
1.1. Nội dung
1.1.1. Ví dụ
- Ý một
---
1.2. Ý khác
- Ý hai
---
II. Nguồn gốc
1. Nội dung
- Ý ba
"""
class Measure:
    RONG_TACH = 1500
    RONG_TOI_DA = 1720
    CAO_GOP_TOI_DA = 1150
    def do(self, sheet):
        return (10000, 10000)
with tempfile.TemporaryDirectory() as t:
    p=pathlib.Path(t)/"chuong-01.md"
    p.write_text(sample, encoding="utf-8")
    n,root,_=x.doc_chuong(p,"test")
    assert not x.loi, x.loi
    assert root["c"][0]["c"][0]["c"][0]["c"][0]["t"]=="1.1.1. Ví dụ"
    maps=x.sinh_maps(root,n,Measure())
    assert len(maps)==3
    assert maps[1]["c"][0]["c"][0]["c"][0]["t"]=="Ý khác"
    assert maps[0]["c"][0]["t"]=="Khái niệm"
    assert maps[0]["c"][0]["c"][0]["c"][0]["c"][0]["t"]=="Ví dụ"
    assert "I. Khái niệm" not in maps[0]["k"]
    p.write_text(sample.replace("\n---\n","\n"),encoding="utf-8")
    n,new,_=x.doc_chuong(p,"test")
    assert len(x.sinh_maps(new,n,Measure()))==1
    assert x.chuan(root)!=x.chuan(new)
    p.write_text("# Chương 1. Cũ\n## Mục\n### Tiểu mục\n- Nội dung",encoding="utf-8")
    n,old,_=x.doc_chuong(p,"test")
    assert not x.loi and "mmMode" not in old
print("OK: static builder numbered outline and explicit page breaks.")

node={"t":"Giả định","b":["Là bộ phận quy định địa điểm, thời gian, chủ thể."],"c":[{"t":"Giả định xác định","b":["Nêu rõ hoàn cảnh."]},{"t":"Giả định tương đối","b":["Mô tả tương đối."]}]}
out=x.mm_node(node)
assert out["d"]=="Là bộ phận quy định địa điểm, thời gian, chủ thể"
assert len(out["c"])==2
maps=x.sinh_maps({"t":"Chương 4. Quy phạm pháp luật","c":[node]},4,Measure())
assert len(maps)==2
assert all(m["c"][0]["d"]==out["d"] for m in maps)
print("OK: parent content survives automatic split.")
