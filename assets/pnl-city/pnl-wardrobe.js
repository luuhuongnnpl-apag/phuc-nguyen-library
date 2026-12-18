'use strict';
/* PNL Wardrobe — kho trang phục và quy tắc mặc đồ theo hoạt động.
   Dữ liệu trang phục là cấu hình tĩnh trên GitHub; trạng thái đang mặc lưu trên trình duyệt theo từng nhân vật
   (khóa riêng pnl.city.wardrobe.v1.<id>), không ghi vào nhật ký ngày PNLDaily để không ảnh hưởng tiến độ cũ. */
const PNLWardrobe = (() => {
    const groups = {
        home: { name: 'Đồ mặc ở nhà', use: 'Sinh hoạt thông thường' },
        work: { name: 'Đồ đi làm', use: 'Đi làm tại Văn phòng công chứng' },
        study: { name: 'Đồ đi học', use: 'Đến Học viện Tư pháp' },
        sleep: { name: 'Đồ ngủ', use: 'Nghỉ ngơi ban đêm' }
        // Có thể bổ sung: sport, event, uniform, season — chỉ cần thêm nhóm và bộ đồ bên dưới.
    };
    // Mỗi bộ: id (mã), name, group, own (điều kiện sở hữu), layers (tài nguyên vẽ trên mô hình nhân vật).
    // Ảnh xem trước được dựng trực tiếp từ layers bằng PNLAvatar, không cần tải tệp ảnh.
    const catalog = [
        { id: 'nha-thun-xanh', name: 'Áo thun xanh lá · quần short', group: 'home', own: 'default', layers: { top: 'tee', color: '#5aa88a', print: '#f3d77a', bottom: 'shorts', pants: '#5b6f86', shoes: '#e9e2d6' } },
        { id: 'nha-bo-cotton', name: 'Bộ cotton màu kem', group: 'home', own: 'default', layers: { top: 'tee', color: '#efe2c8', bottom: 'trousers', pants: '#d8c6a3', shoes: '#e9e2d6' } },
        { id: 'lam-vest-xanh', name: 'Vest xanh than công sở', group: 'work', own: 'default', layers: { top: 'blazer', jacket: '#2f3f63', shirt: '#f3efe6', tie: '#3b5aa0', bottom: 'trousers', bottomF: 'skirt', pants: '#2f3f63', shoes: '#2c2420', item: 'folder' } },
        { id: 'lam-vest-kem', name: 'Vest kem · sơ mi hồng', group: 'work', own: 'default', layers: { top: 'blazer', jacket: '#efe8dc', shirt: '#f2c3bd', bottom: 'trousers', bottomF: 'skirt', pants: '#34405f', shoes: '#2c2420', item: 'folder' } },
        { id: 'hoc-so-mi', name: 'Sơ mi trắng · quần âu', group: 'study', own: 'default', layers: { top: 'shirt', color: '#fbfbf7', bottom: 'trousers', pants: '#3b4766', shoes: '#3a2e28', bag: '#7a5236', item: 'book' } },
        { id: 'hoc-ao-len', name: 'Áo len xanh rêu · balo', group: 'study', own: 'default', layers: { top: 'sweater', color: '#4f7b6a', bottom: 'trousers', pants: '#58585f', shoes: '#3a2e28', bag: '#3b4a5a', item: 'book' } },
        { id: 'ngu-pijama-xanh', name: 'Pijama xanh dương', group: 'sleep', own: 'default', layers: { top: 'pajama', color: '#7ea6cf', trim: '#f6f1e4', bottom: 'trousers', pants: '#7ea6cf', shoes: '#c9d6e3' } },
        { id: 'ngu-pijama-hong', name: 'Pijama hồng phấn', group: 'sleep', own: 'default', layers: { top: 'pajama', color: '#e8aeb7', trim: '#fff6ef', bottom: 'trousers', pants: '#e8aeb7', shoes: '#f0d9dc' } }
    ];
    // Áo choàng tắm: trạng thái tạm sau khi tắm, không nằm trong tủ, không được chọn để ra ngoài.
    const ROBE = { id: 'ao-choang-tam', name: 'Áo choàng tắm', group: 'robe', layers: { top: 'robe', color: '#f4f1ea', trim: '#9ccfd8', bottom: 'shorts', pants: '#f4f1ea', shoes: '#f4f1ea' } };
    const DEFAULT = 'lam-vest-xanh'; // khớp trang phục của ảnh nhân vật cũ, nhân vật đã đi làm không bị chặn sau cập nhật
    const key = id => 'pnl.city.wardrobe.v1.' + id;
    const byId = id => id === ROBE.id ? ROBE : catalog.find(x => x.id === id);

    function blank() { return { version: 1, current: DEFAULT, hair: null, needChange: false, sleptOn: null, owned: catalog.filter(x => x.own === 'default').map(x => x.id) }; }

    function read(id) {
        let s = null;
        try { s = JSON.parse(localStorage.getItem(key(id)) || 'null'); } catch { }
        const b = blank();
        if (!s || s.version !== 1 || !byId(s.current)) return b;
        const hair = s.hair && /^[a-z]+$/.test(s.hair.style || '') && /^#[0-9a-f]{6}$/i.test(s.hair.hair || '') ? { style: s.hair.style, hair: s.hair.hair } : null;
        return { version: 1, current: s.current, hair, needChange: s.needChange === true, sleptOn: typeof s.sleptOn === 'string' ? s.sleptOn : null, owned: Array.isArray(s.owned) ? [...new Set(s.owned.concat(b.owned))].filter(x => byId(x)) : b.owned };
    }
    function write(id, s) {
        try { localStorage.setItem(key(id), JSON.stringify(s)); return true; } catch { return false; }
    }
    const current = id => byId(read(id).current) || byId(DEFAULT);
    const layers = id => (id ? current(id) : byId(DEFAULT)).layers;

    function wear(id, outfitId) {
        const s = read(id), o = byId(outfitId);
        if (!o || o.group === 'robe') throw Error('Trang phục không hợp lệ.');
        if (!s.owned.includes(outfitId)) throw Error('Chưa sở hữu trang phục này.');
        s.current = outfitId; s.needChange = false;
        if (!write(id, s)) throw Error('Không lưu được trang phục. Kiểm tra bộ nhớ trình duyệt.');
        return s;
    }
    function setHair(id, style, color) {
        const s = read(id);
        if (!PNLAvatar.hairStyles.some(h => h[0] === style) || !PNLAvatar.hairColors.some(h => h[0] === color)) throw Error('Kiểu tóc không hợp lệ.');
        s.hair = { style, hair: color };
        if (!write(id, s)) throw Error('Không lưu được kiểu tóc.');
        return s;
    }
    const hair = id => id ? read(id).hair : null;
    function afterBath(id) {
        const s = read(id);
        s.current = ROBE.id; s.needChange = true;
        write(id, s); return s;
    }
    function markSleep(id, day) { const s = read(id); s.sleptOn = day; write(id, s); return s; }
    function clearSleep(id) { const s = read(id); s.sleptOn = null; write(id, s); return s; }

    // Kiểm tra điều kiện ra ngoài / vào địa điểm. Trả về chuỗi lỗi hoặc ''.
    function blockFor(id, target) {
        const s = read(id), o = byId(s.current);
        if (s.needChange || o.group === 'robe') return 'Nhân vật vừa tắm xong và đang mặc áo choàng tắm. Hãy mở tủ quần áo và chọn trang phục mới.';
        if (target === 'outside' && o.group === 'sleep') return 'Nhân vật đang mặc đồ ngủ. Hãy thay trang phục trước khi ra ngoài.';
        if (target === 'notary' && o.group !== 'work') return 'Chưa đủ điều kiện đi làm: hãy về nhà thay Đồ đi làm trước khi vào Văn phòng công chứng.';
        if (target === 'academy' && o.group !== 'study') return 'Chưa đủ điều kiện đi học: hãy về nhà thay Đồ đi học trước khi vào Học viện Tư pháp.';
        return '';
    }
    return { groups, catalog, ROBE, DEFAULT, byId, read, current, layers, hair, setHair, wear, afterBath, markSleep, clearSleep, blockFor };
})();
