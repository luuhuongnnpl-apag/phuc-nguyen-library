#!/usr/bin/env python3
"""Kiểm tra hồ sơ đối chiếu của nội dung học liệu trên GitHub trước khi dựng web."""
import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
REVIEW = ROOT / "kiem-duyet"
UNRESOLVED = re.compile(r"\[(?:KIỂM TRA|KIEM TRA|CHỜ NGUỒN)\]", re.I)
COURSE = re.compile(r'<script id="pn-data" type="application/json">(.*?)</script>', re.S)


def inventory():
    for entry in sorted((ROOT / "noi-dung").glob("*/*")):
        if entry.is_file() and entry.suffix == ".md" and entry.name.lower() != "readme.md":
            yield entry.relative_to(ROOT).as_posix(), entry.read_text(encoding="utf-8")
        if entry.is_dir() and entry.name in {"cau-hoi", "cau-hoi-kho"}:
            for file in sorted(entry.iterdir()):
                if file.is_file() and file.suffix.lower() in {".md", ".txt"} and not file.name.lower().startswith("readme"):
                    yield file.relative_to(ROOT).as_posix(), file.read_text(encoding="utf-8")
    for entry in sorted((ROOT / "hp").glob("*.html")):
        match = COURSE.search(entry.read_text(encoding="utf-8"))
        if match:
            payload = json.loads(match[1])
            # Lý thuyết sinh từ file chương, kiểm tra riêng ở trên.
            payload.pop("ly", None)
            yield entry.relative_to(ROOT).as_posix(), json.dumps(payload, ensure_ascii=False, sort_keys=True)
    for pattern in ("data/van-dap/*.json", "danh-gia/de/*"):
        for file in sorted(ROOT.glob(pattern)):
            if file.is_file():
                text = file.read_bytes().hex() if file.suffix == ".dat" else file.read_text(encoding="utf-8")
                yield file.relative_to(ROOT).as_posix(), text


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def filled(record, fields):
    return all(isinstance(record.get(key), str) and record[key].strip() for key in fields)


def valid_source(source):
    if not isinstance(source, dict) or not filled(source, ("van_ban", "url_toan_van", "vi_tri", "hieu_luc", "ngay_doc")):
        return False
    try:
        url = urlsplit(source["url_toan_van"])
        return (
            url.scheme == "https" and bool(url.hostname) and url.username is None and url.password is None
            and date.fromisoformat(source["ngay_doc"]) <= date.today()
            and source.get("da_doc_toan_van") is True
        )
    except ValueError:
        return False


def failure(text, review):
    if not isinstance(review, dict):
        return "thiếu hồ sơ đối chiếu"
    if review.get("trang_thai") == "cho_nguon":
        return "chờ toàn văn: " + str(review.get("ly_do") or "chưa ghi rõ văn bản và lý do")
    if UNRESOLVED.search(text):
        return "còn đánh dấu cần kiểm tra hoặc chờ nguồn"
    if review.get("sha256") != digest(text):
        return "nội dung đã thay đổi kể từ lần đối chiếu"
    if review.get("trang_thai") != "da_duyet" or not filled(review, ("nguoi_duyet", "doi_chieu")):
        return "thiếu xác nhận của người duyệt hoặc đối chiếu từng nội dung với căn cứ"
    sources = review.get("nguon")
    if not isinstance(sources, list) or not sources or not all(valid_source(source) for source in sources):
        return "thiếu đường dẫn toàn văn, số hiệu, điều khoản, hiệu lực hoặc xác nhận đã đọc đủ"
    return ""


def main():
    items = dict(inventory())
    if sys.argv[1:] == ["--dau-noi-dung"]:
        print(json.dumps({name: digest(text) for name, text in items.items()}, ensure_ascii=False, indent=2))
        return 0
    legacy = json.loads((REVIEW / "moc-chua-doi-chieu.json").read_text(encoding="utf-8"))
    reviews = json.loads((REVIEW / "ho-so.json").read_text(encoding="utf-8"))
    pending, errors = 0, []
    for name, text in items.items():
        review = reviews.get(name)
        if review is None and legacy.get(name) == digest(text):
            pending += 1
            continue
        reason = failure(text, review)
        if reason:
            errors.append(f"{name}: {reason}")
    # Hồ sơ chờ nguồn vẫn phải xuất hiện trong kết quả kể cả khi chưa có file nội dung.
    for name, review in reviews.items():
        if name not in items:
            errors.append(f"{name}: {failure('', review) if isinstance(review, dict) and review.get('trang_thai') == 'cho_nguon' else 'không tìm thấy nội dung tương ứng'}")
    print(f"Kiểm tra căn cứ: {len(items)} mục, {pending} mục cũ chưa đối chiếu, {len(errors)} mục bị chặn.")
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
