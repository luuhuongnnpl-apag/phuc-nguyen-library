'use strict';
/* PNL City Map — một bản đồ quy hoạch thành phố duy nhất, vẽ bằng SVG (không tải ảnh).
   Lưới 6 cột × 4 hàng khối nhà, 3 trục ngang và 5 trục dọc. Tọa độ điểm đi bộ xuất ra theo % để city.js dùng như trước. */
const PNLCityMap = (() => {
    const W = 1920, H = 1200;
    const COLS = [20, 340, 660, 980, 1300, 1620], BW = 280;
    const ROWS = [[20, 250], [290, 540], [580, 840], [880, 1180]];
    const HR = [270, 560, 860], VR = [320, 640, 960, 1280, 1600];
    const HN = ['Đại lộ Pháp Quyền', 'Đường Công Lý', 'Phố Thương Mại'];
    const VN = ['Phố Học Viện', 'Phố Luật Gia', 'Lối công viên', 'Phố Tài Chính', 'Phố Dân Sinh'];
    // Quy hoạch: [id, tên, loại, cột, hàng]. open = đã có chức năng; còn lại hiển thị "đang mở rộng".
    const plan = [
        ['academy', 'Học viện Tư pháp', 'academy', 0, 0, 1], ['justice', 'Sở Tư pháp H', 'justice', 1, 0], ['people', 'UBND tỉnh H', 'people', 2, 0],
        ['court', 'Tòa án', 'court', 3, 0], ['procuracy', 'Viện kiểm sát', 'procuracy', 4, 0], ['school', 'Trường học', 'school', 5, 0],
        ['notary', 'VPCC Phúc Nguyên', 'notary', 0, 1, 1], ['lawfirm', 'Công ty luật', 'lawfirm', 1, 1], ['bank', 'Ngân hàng', 'bank', 4, 1], ['enterprise', 'Doanh nghiệp', 'enterprise', 5, 1],
        ['cafe', 'Quán cà phê', 'cafe', 0, 2, 1], ['post', 'Bưu điện', 'post', 1, 2, 1], ['pharmacy', 'Nhà thuốc', 'pharmacy', 4, 2, 1], ['library', 'Thư viện', 'library', 5, 2, 1],
        ['homes', 'Khu dân cư', 'homes', 0, 3, 1], ['shop', 'Trung tâm mua sắm', 'mall', 1, 3, 1], ['supermarket', 'Siêu thị', 'market', 2, 3, 1],
        ['cinema', 'Rạp chiếu phim', 'cinema', 3, 3, 1], ['gym', 'Khu vận động', 'gym', 4, 3, 1], ['gas', 'Trạm xăng', 'gas', 5, 3]
    ];
    const pct = (x, y) => [+(x / W * 100).toFixed(2), +(y / H * 100).toFixed(2)];
    const nodesU = {}, titles = {}, onH = [[], [], []], onV = VR.map(() => []);
    // Giao lộ
    VR.forEach((x, vi) => HR.forEach((y, hi) => {
        const id = vi === 2 && hi === 1 ? 'center' : 'x' + vi + 'y' + hi;
        nodesU[id] = [x, y]; onH[hi].push(id); onV[vi].push(id);
        titles[id] = id === 'center' ? 'Giữa công viên' : vi === 2 ? 'Cổng ' + (hi ? 'nam' : 'bắc') + ' công viên' : 'Ngã tư ' + VN[vi] + ' – ' + HN[hi];
    }));
    // Cửa các tòa nhà nằm trên trục ngang gần nhất
    const places = plan.map(([id, name, type, c, r, open]) => {
        const cx = COLS[c] + BW / 2, [y0, y1] = ROWS[r];
        const hi = r === 0 ? 0 : r === 1 ? 1 : 2, dx = r === 2 ? -60 : r === 3 ? 60 : 0;
        nodesU[id] = [cx + dx, HR[hi]]; onH[hi].push(id); titles[id] = name;
        const [px, py] = pct(cx, y0 + (r === 3 ? 34 : 26));
        return { id, name, type, c, r, open: !!open, x: px, y: py, box: [COLS[c], y0, BW, y1 - y0] };
    });
    places.push({ id: 'park', name: 'Công viên trung tâm', type: 'park', x: 50, y: 33.5, open: false });
    const edges = [];
    onH.forEach(list => { list.sort((a, b) => nodesU[a][0] - nodesU[b][0]); for (let i = 1; i < list.length; i++) edges.push([list[i - 1], list[i]]); });
    onV.forEach(list => { list.sort((a, b) => nodesU[a][1] - nodesU[b][1]); for (let i = 1; i < list.length; i++) edges.push([list[i - 1], list[i]]); });
    const nodes = Object.fromEntries(Object.entries(nodesU).map(([k, [x, y]]) => [k, pct(x, y)]));
    const destinations = plan.map(p => p[0]);
    const pending = plan.filter(p => !p[5]).map(p => p[0]);

    // ---------- Vẽ ----------
    const tree = (x, y, r = 16) => '<g><ellipse cx="' + x + '" cy="' + (y + r * .9) + '" rx="' + r * .9 + '" ry="' + r * .3 + '" fill="#0000001c"/><rect x="' + (x - 2.5) + '" y="' + y + '" width="5" height="' + r * .8 + '" fill="#7b5a3c"/><circle cx="' + x + '" cy="' + (y - r * .25) + '" r="' + r + '" fill="#5f9e55"/><circle cx="' + (x - r * .35) + '" cy="' + (y - r * .55) + '" r="' + r * .55 + '" fill="#79b866"/></g>';
    const win = (x, y, w, h, cols, rows, c = '#bfe0ef', gap = 8) => {
        let s = ''; const ww = (w - gap * (cols + 1)) / cols, wh = (h - gap * (rows + 1)) / rows; if (ww <= 2 || wh <= 2) return '';
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += '<rect x="' + (x + gap + i * (ww + gap)).toFixed(1) + '" y="' + (y + gap + j * (wh + gap)).toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + wh.toFixed(1) + '" rx="2" fill="' + c + '"/>';
        return s;
    };
    const star = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .4 : r; return (cx + k * Math.cos(a)).toFixed(1) + ',' + (cy + k * Math.sin(a)).toFixed(1); }).join(' ');
    const flag = (x, y) => '<rect x="' + x + '" y="' + y + '" width="3" height="46" fill="#8a8a8a"/><rect x="' + (x + 3) + '" y="' + y + '" width="30" height="20" fill="#da251d"/><polygon points="' + star(x + 18, y + 10.5, 6.5) + '" fill="#ffde00"/>';
    // Khối nhà 2.5D: mái (mặt trên) + mặt tiền có cửa sổ + bóng đổ.
    function block(x, y, w, h, o) {
        const roof = o.roof || 26;
        return '<rect x="' + (x + 8) + '" y="' + (y + 10) + '" width="' + w + '" height="' + h + '" rx="6" fill="#00000022"/>'
            + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + roof + '" rx="5" fill="' + o.top + '"/>'
            + '<rect x="' + x + '" y="' + (y + roof - 4) + '" width="' + w + '" height="' + (h - roof + 4) + '" rx="3" fill="' + o.wall + '"/>'
            + '<rect x="' + x + '" y="' + (y + roof - 4) + '" width="' + w + '" height="6" fill="#0000001a"/>'
            + (o.windows === false ? '' : win(x + 6, y + roof + 4, w - 12, h - roof - 40, o.cols || 5, o.rows || 2, o.glass))
            + (o.door === false ? '' : '<rect x="' + (x + w / 2 - 15) + '" y="' + (y + h - 32) + '" width="30" height="32" rx="3" fill="' + (o.doorc || '#6b4a35') + '"/>');
    }
    const columns = (x, y, w, h, n) => { let s = ''; for (let i = 0; i < n; i++) s += '<rect x="' + (x + 10 + i * (w - 28) / (n - 1)) + '" y="' + y + '" width="8" height="' + h + '" fill="#fbf8ef"/>'; return s; };
    const pediment = (x, y, w, c) => '<path d="M' + (x - 6) + ',' + y + 'L' + (x + w / 2) + ',' + (y - 34) + 'L' + (x + w + 6) + ',' + y + 'Z" fill="' + c + '"/>';
    const sign = (cx, y, t, c = '#1d5677') => '<rect x="' + (cx - t.length * 4.6 - 10) + '" y="' + (y - 13) + '" width="' + (t.length * 9.2 + 20) + '" height="20" rx="5" fill="' + c + '"/><text x="' + cx + '" y="' + (y + 2) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">' + t + '</text>';

    function building(p) {
        const [x0, y0, w, h] = p.box, cx = x0 + w / 2, bx = x0 + 34, bw = w - 68, by = y0 + 44, bh = h - 70;
        let s = '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="14" fill="#e9e2d0"/><rect x="' + (x0 + 8) + '" y="' + (y0 + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="10" fill="#cfe4b5"/>';
        // lối vào nối ra đường
        const toTop = p.r === 3;
        s += toTop ? '<rect x="' + (cx + 46) + '" y="' + y0 + '" width="28" height="44" fill="#ddd3bf"/>' : '<rect x="' + (cx - 14) + '" y="' + (by + bh - 2) + '" width="28" height="' + (y0 + h - by - bh + 2) + '" fill="#ddd3bf"/>';
        const T = p.type;
        if (T === 'academy') s += block(bx - 10, by, bw + 20, bh, { top: '#b55a3c', wall: '#f0dcc2', cols: 6, rows: 2 }) + columns(cx - 40, by + 40, 80, bh - 72, 4) + pediment(cx - 46, by + 28, 92, '#b55a3c') + flag(bx - 2, by - 40);
        else if (T === 'justice') s += block(bx, by, bw, bh, { top: '#a8634a', wall: '#f4e2c6', cols: 5, rows: 2 }) + flag(bx + bw - 34, by - 40);
        else if (T === 'people') s += block(bx - 14, by, bw + 28, bh, { top: '#c79a3a', wall: '#f7e1a0', cols: 6, rows: 2 }) + columns(cx - 46, by + 36, 92, bh - 68, 5) + pediment(cx - 52, by + 24, 104, '#c4392e') + flag(cx - 2, by - 48);
        else if (T === 'court') s += block(bx, by, bw, bh, { top: '#9b3a32', wall: '#efe6d6', cols: 4, rows: 2 }) + columns(cx - 50, by + 34, 100, bh - 66, 6) + pediment(cx - 56, by + 22, 112, '#9b3a32') + '<circle cx="' + cx + '" cy="' + (by + 6) + '" r="9" fill="#e8c44a"/>' + flag(bx + bw - 30, by - 40);
        else if (T === 'procuracy') s += block(bx, by, bw, bh, { top: '#2f5d8a', wall: '#e3ebf4', cols: 4, rows: 2 }) + columns(cx - 46, by + 34, 92, bh - 66, 5) + pediment(cx - 52, by + 22, 104, '#2f5d8a') + '<circle cx="' + cx + '" cy="' + (by + 6) + '" r="9" fill="#e8c44a"/>' + flag(bx, by - 40);
        else if (T === 'school') s += block(bx - 6, by, bw * .62, bh, { top: '#d0673e', wall: '#fbe9b8', cols: 3, rows: 2 }) + '<rect x="' + (bx + bw * .62 + 6) + '" y="' + (by + 20) + '" width="' + (bw * .38) + '" height="' + (bh - 30) + '" rx="8" fill="#d8b98c"/>' + flag(bx + bw - 8, by + 6);
        else if (T === 'notary') s += block(bx, by, bw, bh, { top: '#2e6f6a', wall: '#eef3ee', cols: 5, rows: 2, doorc: '#2e6f6a' }) + sign(cx, by + bh - 44, 'VPCC', '#2e6f6a');
        else if (T === 'lawfirm') s += block(bx + 20, by - 18, bw - 40, bh + 18, { top: '#3a4b63', wall: '#8fb2cf', glass: '#d9ecf7', cols: 4, rows: 4, roof: 18 }) + sign(cx, by + bh - 44, 'LUẬT', '#3a4b63');
        else if (T === 'bank') s += block(bx, by, bw, bh, { top: '#7a6224', wall: '#f3ead2', cols: 4, rows: 2 }) + columns(cx - 50, by + 34, 100, bh - 66, 6) + pediment(cx - 56, by + 22, 112, '#b8912f') + sign(cx, by - 4, 'BANK', '#7a6224');
        else if (T === 'enterprise') s += block(bx + 10, by - 26, bw - 20, bh + 26, { top: '#3d5f5a', wall: '#a7c6c1', glass: '#e2f2f0', cols: 4, rows: 5, roof: 18 }) + block(bx - 14, by + 60, 40, bh - 60, { top: '#58736f', wall: '#c2d8d4', cols: 1, rows: 3, roof: 12, door: false });
        else if (T === 'cafe') s += block(bx, by + 20, bw, bh - 20, { top: '#6b4a35', wall: '#f6e6cf', cols: 4, rows: 1 }) + '<path d="M' + bx + ',' + (by + 52) + 'h' + bw + 'l-10,20h-' + (bw - 20) + 'z" fill="#c9553e"/>' + [0, 1, 2, 3, 4, 5, 6].map(i => '<rect x="' + (bx + 6 + i * bw / 7) + '" y="' + (by + 52) + '" width="' + (bw / 14) + '" height="20" fill="#fff" opacity=".7"/>').join('') + '<circle cx="' + (bx - 8) + '" cy="' + (by + bh + 6) + '" r="12" fill="#e9b949"/><circle cx="' + (bx + bw + 8) + '" cy="' + (by + bh + 6) + '" r="12" fill="#e9b949"/>';
        else if (T === 'post') s += block(bx, by, bw, bh, { top: '#c99a1f', wall: '#fbe08a', cols: 4, rows: 2 }) + '<rect x="' + (cx - 18) + '" y="' + (by + 4) + '" width="36" height="16" rx="3" fill="#fff"/><path d="M' + (cx - 18) + ',' + (by + 4) + 'l18,9l18,-9" stroke="#c99a1f" stroke-width="2" fill="none"/>';
        else if (T === 'pharmacy') s += block(bx, by, bw, bh, { top: '#2f8a5b', wall: '#eaf6ee', cols: 4, rows: 2 }) + '<rect x="' + (cx - 5) + '" y="' + (by - 6) + '" width="10" height="28" fill="#2fbf6b"/><rect x="' + (cx - 14) + '" y="' + (by + 3) + '" width="28" height="10" fill="#2fbf6b"/>';
        else if (T === 'library') s += block(bx, by, bw, bh, { top: '#5f4a7a', wall: '#efe9f4', cols: 4, rows: 2 }) + columns(cx - 46, by + 34, 92, bh - 66, 5) + pediment(cx - 52, by + 22, 104, '#5f4a7a');
        else if (T === 'homes') s += [[x0 + 30, y0 + 60], [x0 + 150, y0 + 50], [x0 + 40, y0 + 170], [x0 + 160, y0 + 170]].map(([hx, hy], i) => block(hx, hy, 92, 96, { cols: 2, rows: 1, top: ['#c4593e', '#4f7f8f', '#8a5a9a', '#c48a3e'][i], wall: '#fbf2e2', cols: 2, rows: 1, roof: 30 })).join('') + sign(cx, y0 + 40, 'Nhà riêng', '#20516a');
        else if (T === 'mall') s += block(bx - 16, by, bw + 32, bh, { top: '#4b6a8a', wall: '#a9cbe6', glass: '#e4f2fb', cols: 6, rows: 3, roof: 20 }) + sign(cx, by + 4, 'MALL', '#4b6a8a');
        else if (T === 'market') s += block(bx - 10, by + 10, bw + 20, bh - 10, { top: '#d0673e', wall: '#fff1d6', cols: 5, rows: 1 }) + sign(cx, by + 50, 'SIÊU THỊ', '#d0673e') + [0, 1, 2, 3].map(i => '<rect x="' + (bx + i * 52) + '" y="' + (y0 + h - 22) + '" width="3" height="16" fill="#fff"/>').join('');
        else if (T === 'cinema') s += block(bx, by, bw, bh, { top: '#5a1f2e', wall: '#a8324a', glass: '#f6d27a', cols: 3, rows: 1 }) + '<rect x="' + (bx + 14) + '" y="' + (by + 34) + '" width="' + (bw - 28) + '" height="26" rx="4" fill="#2b1018"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => '<circle cx="' + (bx + 22 + i * (bw - 44) / 7) + '" cy="' + (by + 47) + '" r="3.5" fill="#ffe08a"/>').join('');
        else if (T === 'gym') s += '<rect x="' + (x0 + 26) + '" y="' + (y0 + 40) + '" width="' + (w - 52) + '" height="' + (h - 70) + '" rx="40" fill="#c96a4a"/><rect x="' + (x0 + 46) + '" y="' + (y0 + 58) + '" width="' + (w - 92) + '" height="' + (h - 106) + '" rx="24" fill="#6fae5a"/><path d="M' + cx + ',' + (y0 + 58) + 'V' + (y0 + h - 48) + '" stroke="#fff" stroke-width="3"/><circle cx="' + cx + '" cy="' + (y0 + h / 2 - 6) + '" r="22" stroke="#fff" stroke-width="3" fill="none"/>';
        else if (T === 'gas') s += '<rect x="' + (bx - 10) + '" y="' + (by + 10) + '" width="' + (bw + 20) + '" height="20" rx="4" fill="#d43b2f"/><rect x="' + (bx + 10) + '" y="' + (by + 30) + '" width="8" height="70" fill="#9aa"/><rect x="' + (bx + bw - 18) + '" y="' + (by + 30) + '" width="8" height="70" fill="#9aa"/>' + [0, 1].map(i => '<rect x="' + (cx - 40 + i * 60) + '" y="' + (by + 60) + '" width="20" height="34" rx="3" fill="#f1f1ee"/>').join('');
        if (!['homes', 'gym', 'gas'].includes(T)) s += tree(x0 + 22, y0 + h - 36, 12) + tree(x0 + w - 22, y0 + h - 36, 12);
        return '<g class="map-bld" data-place="' + p.id + '">' + s + '</g>';
    }

    function park() {
        const x = 660, y = 290, w = 600, h = 550;
        let s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="18" fill="#e9e2d0"/><rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="14" fill="#a9d18e"/>'
            + '<path d="M' + (x + 8) + ',560H' + (x + w - 8) + 'M960,' + (y + 8) + 'V' + (y + h - 8) + '" stroke="#efe4c9" stroke-width="30" stroke-linecap="round"/>'
            + '<circle cx="960" cy="560" r="78" fill="#efe4c9"/><circle cx="960" cy="560" r="56" fill="#8ccbe6"/><circle cx="960" cy="560" r="44" fill="#a8dcf0"/><circle cx="960" cy="560" r="12" fill="#fff" opacity=".8"/>'
            + '<ellipse cx="800" cy="420" rx="70" ry="40" fill="#8fc2dd"/><rect x="1080" y="680" width="90" height="56" rx="6" fill="#d8b98c"/><path d="M1070,690l55,-34l55,34z" fill="#b55a3c"/>';
        [[700, 330], [740, 470], [880, 360], [1040, 350], [1130, 330], [1210, 420], [1200, 520], [700, 640], [760, 760], [860, 700], [1020, 760], [1220, 760], [1180, 640], [890, 470], [1050, 470]].forEach(([a, b]) => s += tree(a, b, 18));
        return s;
    }

    function svg() {
        let s = '<svg class="city-map-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Bản đồ quy hoạch thành phố thực hành nghề luật">'
            + '<rect width="' + W + '" height="' + H + '" fill="#bcd8a4"/>';
        // đường
        HR.forEach(y => s += '<rect x="0" y="' + (y - 20) + '" width="' + W + '" height="40" fill="#6f7780"/><path d="M0,' + y + 'H' + W + '" stroke="#f4efdf" stroke-width="3" stroke-dasharray="22 18"/>');
        VR.forEach((x, i) => { if (i !== 2) s += '<rect x="' + (x - 20) + '" y="0" width="40" height="' + H + '" fill="#6f7780"/><path d="M' + x + ',0V' + H + '" stroke="#f4efdf" stroke-width="3" stroke-dasharray="22 18"/>'; else s += '<rect x="' + (x - 20) + '" y="0" width="40" height="290" fill="#6f7780"/><rect x="' + (x - 20) + '" y="840" width="40" height="' + (H - 840) + '" fill="#6f7780"/>'; });
        VR.forEach(x => HR.forEach(y => { for (let k = -2; k <= 2; k++) s += '<rect x="' + (x - 34) + '" y="' + (y + k * 7 - 2) + '" width="10" height="4" fill="#f4efdf"/><rect x="' + (x + 24) + '" y="' + (y + k * 7 - 2) + '" width="10" height="4" fill="#f4efdf"/>'; }));
        s += park();
        places.filter(p => p.box).forEach(p => s += building(p));
        // tên phố
        HN.forEach((n, i) => s += '<text x="' + (i === 1 ? 470 : 1450) + '" y="' + (HR[i] + 5) + '" font-size="13" fill="#e9edf0" font-family="system-ui,sans-serif" text-anchor="middle" opacity=".85">' + n + '</text>');
        // vài xe trên đường cho sinh động
        [[480, 262, '#d9534f'], [1120, 852, '#3c7dd9'], [1620, 552, '#f0ad4e'], [312, 700, '#5cb85c']].forEach(([a, b, c]) => s += '<rect x="' + a + '" y="' + b + '" width="34" height="16" rx="5" fill="' + c + '"/><rect x="' + (a + 8) + '" y="' + (b + 3) + '" width="16" height="10" rx="2" fill="#dff1fb"/>');
        return s + '</svg>';
    }
    return { W, H, places, nodes, edges, titles, destinations, pending, svg };
})();
