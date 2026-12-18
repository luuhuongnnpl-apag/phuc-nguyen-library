'use strict';
/* PNL Avatar — nhân vật chibi vẽ bằng SVG, nhiều tư thế, trang phục theo lớp.
   Không tải tệp ảnh: mỗi tư thế được dựng thành data URL và lưu đệm theo khóa (ngoại hình + trang phục + tư thế). */
const PNLAvatar = (() => {
    const SKIN = '#f7d6c1', SKIN_SH = '#e8b9a1', EYE = '#4a2c20', LINE = '#6b4a3a';
    const looks = [
        { name: 'An', fem: true, hair: '#6b4632', style: 'long' },
        { name: 'Minh', fem: false, hair: '#5b3b27', style: 'short' },
        { name: 'Linh', fem: true, hair: '#6e4a34', style: 'bun' },
        { name: 'Nam', fem: false, hair: '#2e2621', style: 'spiky' },
        { name: 'Hương', fem: true, hair: '#5d3d2c', style: 'bob', glasses: true, older: true },
        { name: 'Khánh', fem: false, hair: '#8d8b86', style: 'side', older: true }
    ];
    // Trang phục mặc định khi chưa có dữ liệu tủ đồ: đồ công sở như ảnh nhân vật cũ.
    const FALLBACK = { top: 'blazer', jacket: '#2f3f63', shirt: '#f3efe6', tie: '#3b5aa0', bottom: 'trousers', bottomF: 'skirt', pants: '#2f3f63', shoes: '#2c2420', item: 'folder' };
    const cache = new Map();

    const hairBack = (l) => '<g transform="' + HEAD + '">' + (({
        long: '<path fill="' + l.hair + '" d="M24,60C20,30 40,17 60,17C82,17 100,30 96,60C101,92 104,122 95,142C89,133 88,121 89,104L31,104C32,121 31,133 25,142C16,122 19,92 24,60Z"/>',
        bob: '<path fill="' + l.hair + '" d="M25,60C22,30 40,19 60,19C80,19 98,30 95,60C98,77 99,92 93,101L27,101C21,92 22,77 25,60Z"/>',
        bun: '<circle cx="60" cy="19" r="12" fill="' + l.hair + '"/>',
        ponytail: '<path fill="' + l.hair + '" d="M82,28C106,30 112,66 100,104C96,86 92,62 82,44Z"/><circle cx="86" cy="30" r="5" fill="#c4544c"/>'
    })[l.style] || '').replace(/fill="#[0-9a-fA-F]{6}"/, 'fill="url(#hg)"') + '</g>';

    const hairFront = (l) => ({
        short: 'M26,62C22,32 42,20 60,20C80,20 98,32 94,62C92,54 89,49 86,46C84,52 82,55 80,56C78,48 74,44 68,42C64,48 58,50 50,50C52,47 53,44 52,41C46,46 40,48 33,49C31,53 28,57 26,62Z',
        spiky: 'M26,60C23,36 34,24 44,22L48,12L55,20L61,9L67,20L75,12L77,23C90,28 97,38 94,60C92,53 89,48 86,45C84,51 82,54 80,55C78,47 73,43 67,41C63,47 57,49 49,49C51,46 52,43 51,40C45,45 39,47 32,48C30,52 28,56 26,60Z',
        side: 'M26,60C24,30 44,20 62,20C82,20 97,32 94,60C92,50 88,44 82,41C72,46 58,46 46,40C40,46 32,52 26,60Z'
    })[l.style] || 'M24,66C20,34 40,20 60,20C82,20 100,34 96,66C94,58 91,52 88,48C86,56 84,60 82,62C80,52 76,46 70,42C66,50 60,54 52,55C56,50 57,46 56,42C50,48 42,52 34,54C36,50 37,47 36,44C32,50 28,58 24,66Z';
    // Lọn tóc hai bên má cho kiểu tóc nữ.
    const sideLocks = l => ['long', 'bob', 'bun', 'ponytail'].includes(l.style) ? '<path fill="url(#hg)" d="M26,58C21,74 23,90 31,99C30,86 31,72 33,62Z"/><path fill="url(#hg)" d="M94,58C99,74 97,90 89,99C90,86 89,72 87,62Z"/>' : '';

    const hex = c => c.replace('#', '').match(/../g).map(x => parseInt(x, 16));
    const tone = (c, k) => '#' + hex(c).map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))).toString(16).padStart(2, '0')).join('');
    // Bảng màu chuyển sắc dùng chung cho mỗi hình (tóc, da, mống mắt, bóng vải).
    const defs = l => '<defs><linearGradient id="hg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="' + tone(l.hair, .22) + '"/><stop offset="1" stop-color="' + tone(l.hair, -.28) + '"/></linearGradient>'
        + '<radialGradient id="sk" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#fde6d6"/><stop offset="1" stop-color="#f0c3a9"/></radialGradient>'
        + '<linearGradient id="ir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1810"/><stop offset=".55" stop-color="#5a3423"/><stop offset="1" stop-color="#a8704a"/></linearGradient>'
        + '<radialGradient id="ch"><stop offset="0" stop-color="#f28f88" stop-opacity=".7"/><stop offset="1" stop-color="#f28f88" stop-opacity="0"/></radialGradient>'
        + '<linearGradient id="cs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".14"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>';
    const HEAD = 'translate(60 94) scale(1.17) translate(-60 -94)';

    function head(l, o = {}) {
        const dx = o.look || 0, closed = o.closed;
        const eye = (x, side) => closed
            ? '<path class="no" d="M' + (x - 6) + ',65Q' + x + ',70 ' + (x + 6) + ',65" stroke="#3a2219" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
            : '<ellipse cx="' + x + '" cy="64" rx="6.4" ry="7.8" fill="url(#ir)"/><ellipse cx="' + x + '" cy="64.6" rx="3.2" ry="4" fill="#24130d"/>'
              + '<circle class="no" cx="' + (x - 2.3) + '" cy="60.6" r="2.4" fill="#fff"/><circle class="no" cx="' + (x + 2.2) + '" cy="68" r="1.2" fill="#fff" opacity=".9"/>'
              + '<path class="no" d="M' + (x - 7.4) + ',59.5Q' + x + ',53.5 ' + (x + 7.4) + ',59.5" stroke="#2e1a13" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
              + (l.fem ? '<path class="no" d="M' + (side < 0 ? x - 7.2 : x + 7.2) + ',59.8l' + (side < 0 ? -2.6 : 2.6) + ',-2.2" stroke="#2e1a13" stroke-width="1.8" stroke-linecap="round"/>' : '');
        let s = '<ellipse cx="27" cy="65" rx="6" ry="7" fill="url(#sk)"/><ellipse cx="93" cy="65" rx="6" ry="7" fill="url(#sk)"/>'
            + '<path fill="url(#sk)" d="M27,58C27,36 42,28 60,28C78,28 93,36 93,58C93,80 80,92 60,92C40,92 27,80 27,58Z"/>'
            + '<path class="no" fill="#7a4a3a" opacity=".12" d="' + hairFront(l) + '" transform="translate(0 4)"/>'
            + '<ellipse class="no" cx="' + (40 + dx) + '" cy="75" rx="7" ry="4.4" fill="url(#ch)"/><ellipse class="no" cx="' + (80 + dx) + '" cy="75" rx="7" ry="4.4" fill="url(#ch)"/>'
            + eye(46.5 + dx, -1) + eye(73.5 + dx, 1)
            + '<path class="no" d="M' + (41 + dx) + ',50.5Q46,48 ' + (51 + dx) + ',50M' + (69 + dx) + ',50Q74,48 ' + (79 + dx) + ',50.5" stroke="' + tone(l.hair, -.2) + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
            + '<path class="no" d="M' + (59 + dx) + ',72q1,1.4 2.2,0" stroke="#d6957f" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
        if (o.mouth === 'o') s += '<ellipse class="no" cx="' + (60 + dx) + '" cy="80" rx="2.8" ry="2.2" fill="#a9463f"/>';
        else if (l.fem && !closed) s += '<path class="no" d="M' + (54.5 + dx) + ',77.5Q' + (60 + dx) + ',85 ' + (65.5 + dx) + ',77.5Z" fill="#a9463f"/><path class="no" d="M' + (57 + dx) + ',81.5Q' + (60 + dx) + ',79.5 ' + (63 + dx) + ',81.5Q' + (60 + dx) + ',84 ' + (57 + dx) + ',81.5Z" fill="#ec8c84"/>';
        else s += '<path class="no" d="M' + (55 + dx) + ',78Q' + (60 + dx) + ',83 ' + (65 + dx) + ',78" stroke="#9c443d" stroke-width="2" fill="none" stroke-linecap="round"/>';
        if (l.older) s += '<path class="no" d="M' + (37 + dx) + ',70q2,3 0,6M' + (83 + dx) + ',70q-2,3 0,6" stroke="#dfa58d" stroke-width="1.1" fill="none"/>';
        if (l.fem) s += '<circle cx="27" cy="73" r="2.4" fill="#fffaf0"/><circle cx="93" cy="73" r="2.4" fill="#fffaf0"/>';
        s += sideLocks(l) + '<path fill="url(#hg)" d="' + hairFront(l) + '"/>'
            + '<path class="no" d="M40,34Q52,27 66,29M72,31Q82,35 87,44" stroke="#fff" stroke-opacity=".28" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
        if (l.style === 'side') s += '<path class="no" d="M44,30Q50,36 48,42" stroke="' + tone(l.hair, -.3) + '" stroke-width="1.2" fill="none"/>';
        if (l.glasses && !closed) s += '<g class="no" fill="none" stroke="#5b4a3f" stroke-width="1.7"><circle cx="' + (46.5 + dx) + '" cy="64" r="9.5"/><circle cx="' + (73.5 + dx) + '" cy="64" r="9.5"/><path d="M' + (56 + dx) + ',63h8"/></g>';
        return '<g transform="' + HEAD + '">' + s + '</g>';
    }

    // Phần thân trên: tay, áo. side: 'arms' | 'lap' | 'reach' | 'none'
    function torso(o, arms) {
        const top = o.top, c = o.top === 'blazer' ? o.shirt : o.color;
        let s = '<rect x="54" y="86" width="12" height="12" fill="' + SKIN_SH + '"/>';
        const sleeve = o.top === 'blazer' ? o.jacket : o.top === 'robe' ? o.color : c;
        const shortSleeve = top === 'tee';
        const arm = (x, flip) => {
            const r = 'rotate(' + (flip ? -7 : 7) + ' ' + (x + 5.5) + ' 104)';
            const limb = (y1, y2, c) => '<path fill="' + c + '" d="M' + x + ',' + y1 + 'Q' + (x - 1.5) + ',' + ((y1 + y2) / 2) + ' ' + (x + 1.5) + ',' + y2 + 'L' + (x + 9.5) + ',' + y2 + 'Q' + (x + 11.5) + ',' + ((y1 + y2) / 2) + ' ' + (x + 11) + ',' + y1 + 'Q' + (x + 5.5) + ',' + (y1 - 4) + ' ' + x + ',' + y1 + 'Z"/>';
            return '<g transform="' + r + '">' + (shortSleeve ? limb(112, 146, SKIN) + limb(103, 119, sleeve) : limb(104, 146, sleeve))
                + '<ellipse cx="' + (x + 5.5) + '" cy="149" rx="4.8" ry="5.2" fill="' + SKIN + '"/></g>';
        };
        if (arms === 'arms' || arms === 'reach') s += arm(28, false);
        if (arms === 'arms') s += arm(81, true);
        s += '<path fill="' + c + '" d="M39,100Q60,94 81,100L84,150L36,150Z"/><path class="no" fill="url(#cs)" d="M39,100Q60,94 81,100L84,150L36,150Z"/>';
        if (top === 'blazer') {
            s += '<path fill="#ffffff" d="M53,98L60,110L67,98Z" opacity=".9"/>';
            if (o.tie) s += '<path fill="' + o.tie + '" d="M58,104h4l1.6,4l-1.6,24l-2,3l-2,-3l-1.6,-24Z"/>';
            s += '<path fill="' + o.jacket + '" d="M39,100Q48,96 54,97L58,128L56,150L36,150Z"/><path fill="' + o.jacket + '" d="M81,100Q72,96 66,97L62,128L64,150L84,150Z"/>'
                + '<path d="M54,97L52,112L58,128M66,97L68,112L62,128" stroke="#00000033" stroke-width="1.2" fill="none"/>';
        } else if (top === 'shirt') {
            s += '<path fill="#ffffff" d="M52,98L59,108L55,110ZM68,98L61,108L65,110Z"/><path d="M60,108V148" stroke="#00000022" stroke-width="1"/>'
                + '<circle cx="60" cy="118" r="1.1" fill="#00000044"/><circle cx="60" cy="130" r="1.1" fill="#00000044"/><circle cx="60" cy="142" r="1.1" fill="#00000044"/>';
        } else if (top === 'tee') {
            s += '<path d="M53,98Q60,105 67,98" stroke="#00000033" stroke-width="1.6" fill="none"/>';
            if (o.print) s += '<circle cx="60" cy="122" r="7" fill="' + o.print + '" opacity=".85"/>';
        } else if (top === 'sweater') {
            s += '<path fill="#ffffff" d="M53,98L60,105L67,98Z"/><path d="M37,146H83" stroke="#00000026" stroke-width="3"/>';
        } else if (top === 'pajama') {
            s += '<path d="M52,98L60,112L68,98" stroke="' + o.trim + '" stroke-width="2.4" fill="none"/>'
                + '<circle cx="60" cy="122" r="1.6" fill="' + o.trim + '"/><circle cx="60" cy="134" r="1.6" fill="' + o.trim + '"/>'
                + '<circle cx="45" cy="118" r="1.4" fill="#ffffff66"/><circle cx="74" cy="128" r="1.4" fill="#ffffff66"/><circle cx="48" cy="140" r="1.4" fill="#ffffff66"/>';
        } else if (top === 'robe') {
            s += '<path d="M50,98L66,150" stroke="#00000022" stroke-width="1.5"/><rect x="37" y="132" width="47" height="5" fill="' + o.trim + '"/>';
        }
        if (o.bag) s += '<path d="M44,100L47,148M76,100L73,148" stroke="' + o.bag + '" stroke-width="4" stroke-linecap="round"/>';
        if (arms === 'arms' || arms === 'reach') {
            if (arms === 'arms') {
                if (o.item === 'folder') s += '<rect x="78" y="128" width="16" height="22" rx="2" fill="#8a5a3c" transform="rotate(-8 86 139)"/>';
                if (o.item === 'book') s += '<rect x="78" y="128" width="15" height="20" rx="2" fill="#5b7fa8" transform="rotate(-8 86 139)"/>';
            }
        }
        if (arms === 'lap') {
            s += '<rect x="32" y="102" width="11" height="34" rx="5.5" fill="' + sleeve + '" transform="rotate(-18 37 104)"/><rect x="77" y="102" width="11" height="34" rx="5.5" fill="' + sleeve + '" transform="rotate(18 83 104)"/>'
                + '<circle cx="47" cy="137" r="5.6" fill="' + SKIN + '"/><circle cx="73" cy="137" r="5.6" fill="' + SKIN + '"/>';
        }
        if (arms === 'reach') {
            s += '<g class="press"><rect x="12" y="104" width="36" height="11" rx="5.5" fill="' + sleeve + '" transform="rotate(-14 44 110)"/><circle cx="12" cy="103" r="5.6" fill="' + SKIN + '"/><rect x="2" y="97" width="9" height="13" rx="2" fill="#222" transform="rotate(-14 6 103)"/><circle cx="5" cy="100" r="1.2" fill="#e44"/></g>'
                + '<rect x="77" y="102" width="11" height="34" rx="5.5" fill="' + sleeve + '" transform="rotate(18 83 104)"/><circle cx="73" cy="137" r="5.6" fill="' + SKIN + '"/>';
        }
        return s;
    }

    function legs(o, l, seated) {
        const kind = l.fem && o.bottomF ? o.bottomF : o.bottom, p = o.pants || o.color;
        const shoe = '<ellipse cx="49" cy="208" rx="9" ry="4.5" fill="' + (o.shoes || '#3a2e28') + '"/><ellipse cx="71" cy="208" rx="9" ry="4.5" fill="' + (o.shoes || '#3a2e28') + '"/>';
        if (seated) {
            // Đùi nhìn chính diện bị rút ngắn, cẳng chân thẳng xuống.
            let s = '';
            if (kind === 'skirt') s += '<path fill="' + p + '" d="M36,148H84L86,180H34Z"/>' + '<rect x="44" y="178" width="10" height="27" rx="4" fill="' + SKIN + '"/><rect x="66" y="178" width="10" height="27" rx="4" fill="' + SKIN + '"/>';
            else if (kind === 'shorts') s += '<path fill="' + p + '" d="M36,148H84L85,176H35Z"/>' + '<rect x="43" y="174" width="12" height="31" rx="5" fill="' + SKIN + '"/><rect x="65" y="174" width="12" height="31" rx="5" fill="' + SKIN + '"/>';
            else s += '<path fill="' + p + '" d="M36,148H84L85,178H35Z"/><rect x="40" y="172" width="18" height="34" rx="4" fill="' + p + '"/><rect x="62" y="172" width="18" height="34" rx="4" fill="' + p + '"/>';
            return s + shoe;
        }
        let a = '', b = '';
        if (kind === 'skirt') {
            a = '<rect x="45" y="180" width="9" height="26" rx="4" fill="' + SKIN + '"/>';
            b = '<rect x="66" y="180" width="9" height="26" rx="4" fill="' + SKIN + '"/>';
            return '<g class="leg-a">' + a + '<ellipse cx="49" cy="208" rx="8" ry="4.5" fill="' + (o.shoes || '#3a2e28') + '"/></g><g class="leg-b">' + b + '<ellipse cx="71" cy="208" rx="8" ry="4.5" fill="' + (o.shoes || '#3a2e28') + '"/></g><path fill="' + p + '" d="M37,146H83L87,184H33Z"/>';
        }
        const cut = kind === 'shorts' ? 172 : 206;
        a = '<path fill="' + p + '" d="M38,146H60L58,' + cut + 'H40Z"/>' + (kind === 'shorts' ? '<rect x="42" y="170" width="13" height="36" rx="5" fill="' + SKIN + '"/>' : '');
        b = '<path fill="' + p + '" d="M60,146H82L80,' + cut + 'H62Z"/>' + (kind === 'shorts' ? '<rect x="65" y="170" width="13" height="36" rx="5" fill="' + SKIN + '"/>' : '');
        return '<g class="leg-a">' + a + '<ellipse cx="49" cy="208" rx="9" ry="4.5" fill="' + (o.shoes || '#3a2e28') + '"/></g><g class="leg-b">' + b + '<ellipse cx="71" cy="208" rx="9" ry="4.5" fill="' + (o.shoes || '#3a2e28') + '"/></g>';
    }

    const STYLE = '<style>[fill]:not([fill=none]):not(.no){stroke:#3a261c;stroke-opacity:.38;stroke-width:1.25;stroke-linejoin:round}.walk .leg-a{animation:wa .5s ease-in-out infinite alternate}.walk .leg-b{animation:wa .5s ease-in-out infinite alternate-reverse}'
        + '.walk .body{animation:bob .25s ease-in-out infinite alternate}@keyframes wa{from{transform:translateY(-4px)}to{transform:translateY(1px)}}@keyframes bob{to{transform:translateY(-2px)}}'
        + '.press{animation:pr 1.1s ease-in-out 2;transform-origin:44px 110px}@keyframes pr{50%{transform:rotate(-6deg)}}'
        + '.drop{animation:dr .7s linear infinite}@keyframes dr{from{transform:translateY(-30px);opacity:0}30%{opacity:.9}to{transform:translateY(60px);opacity:0}}'
        + '.cover{animation:cv 1.4s ease-out forwards}@keyframes cv{from{transform:translateY(64px)}to{transform:translateY(0)}}'
        + '.uncover{animation:uc 1.2s ease-in forwards}@keyframes uc{to{transform:translateY(64px)}}'
        + '.z{animation:zz 2.4s ease-in-out infinite}@keyframes zz{from{opacity:0;transform:translate(0,6px)}50%{opacity:1}to{opacity:0;transform:translate(8px,-10px)}}'
        + '.cloth{animation:cl 1.6s ease-in-out infinite}@keyframes cl{50%{transform:translateY(-8px) rotate(-8deg)}}'
        + '.breathe{animation:br 3.2s ease-in-out infinite;transform-origin:60px 210px}@keyframes br{50%{transform:scaleY(1.012)}}</style>';

    function standing(l, o, extra = {}) {
        return (extra.walk ? '<g class="walk">' : '<g class="breathe">') + hairBack(l) + legs(o, l, false) + '<g class="body">' + torso(o, 'arms') + head(l, extra) + '</g></g>';
    }

    function seated(l, o, reach) {
        return hairBack(l) + legs(o, l, true) + torso(o, reach ? 'reach' : 'lap') + head(l, { look: -4 });
    }

    // app: tùy biến ngoại hình theo ngày (kiểu tóc, màu tóc), ghi đè lên mẫu gốc.
    function build(lookIndex, outfit, pose, app) {
        const l = Object.assign({}, looks[lookIndex] || looks[0], app && app.style ? { style: app.style } : {}, app && app.hair ? { hair: app.hair } : {}), o = outfit && outfit.top ? outfit : FALLBACK;
        const wrap = (body, w = 120, h = 220) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -20 ' + w + ' ' + (h + 20) + '">' + STYLE + defs(l) + body + '</svg>';
        switch (pose) {
            case 'walk': return wrap(standing(l, o, { walk: true }));
            case 'sit': return wrap(seated(l, o, false));
            case 'reach': return wrap(seated(l, o, true));
            case 'lie': case 'cover': case 'sleep': case 'wake': {
                // Nằm trên giường nhìn từ trên xuống: đầu trên gối, chăn kéo từ chân lên ngực.
                const closed = pose === 'sleep';
                const blanket = '<g class="' + (pose === 'cover' ? 'cover' : pose === 'wake' ? 'uncover' : '') + '"' + (pose === 'lie' ? ' transform="translate(0 64)"' : '') + '>'
                    + '<rect x="22" y="112" width="156" height="106" rx="10" fill="#2f7f79"/><rect x="22" y="112" width="156" height="16" rx="8" fill="#f2ece0"/><path d="M30,150H170M30,182H170" stroke="#ffffff22" stroke-width="3"/></g>';
                const z = closed ? '<g fill="#3d5f86" font-family="sans-serif" font-weight="700"><text class="z" x="140" y="40" font-size="16">z</text><text class="z" x="152" y="26" font-size="12" style="animation-delay:.8s">z</text></g>' : '';
                return wrap('<rect x="44" y="14" width="112" height="44" rx="14" fill="#fbf7ee" stroke="#e5dccb"/><g transform="translate(40 0)">' + hairBack(l) + legs(o, l, false) + torso(o, 'arms') + head(l, { closed }) + '</g>' + blanket + z, 200, 220);
            }
            case 'shower':
                return wrap('<g transform="translate(0 0)">' + hairBack(l) + '<rect x="54" y="86" width="12" height="14" fill="' + SKIN_SH + '"/><path fill="' + SKIN + '" d="M39,100Q60,94 81,100L84,150L36,150Z"/>' + head(l, { closed: true }) + '</g>'
                    + '<rect x="18" y="104" width="84" height="112" rx="6" fill="#d4ecf1" opacity=".96"/><path d="M28,112V206M44,110V208M60,112V206M76,110V208M92,112V206" stroke="#ffffff99" stroke-width="2"/>'
                    + '<g fill="#7cc4dc">' + [24, 40, 56, 72, 88, 32, 64, 96].map((x, i) => '<rect class="drop" style="animation-delay:' + (i * 0.09).toFixed(2) + 's" x="' + x + '" y="20" width="2" height="9" rx="1"/>').join('') + '</g>'
                    + '<circle cx="30" cy="40" r="9" fill="#fff" opacity=".4"/><circle cx="90" cy="34" r="11" fill="#fff" opacity=".35"/>');
            case 'change':
                return wrap(hairBack(l) + '<rect x="54" y="86" width="12" height="14" fill="' + SKIN_SH + '"/>' + head(l, { mouth: 'o' })
                    + '<g><rect x="10" y="98" width="33" height="118" rx="3" fill="#c9a27a" stroke="#8a6644"/><rect x="44" y="98" width="33" height="118" rx="3" fill="#d6b28a" stroke="#8a6644"/><rect x="78" y="98" width="33" height="118" rx="3" fill="#c9a27a" stroke="#8a6644"/>'
                    + '<path d="M16,110H37M50,110H71M84,110H105" stroke="#8a6644" stroke-width="2"/></g>'
                    + '<g class="cloth"><path fill="' + (o.color || o.jacket) + '" d="M86,90l10,-8l12,4l-4,10l-14,2Z"/></g>');
            default: return wrap(standing(l, o, {}));
        }
    }

    function url(lookIndex, outfit, pose = 'stand', app = null) {
        const k = lookIndex + '|' + pose + '|' + JSON.stringify(outfit || null) + '|' + JSON.stringify(app);
        let v = cache.get(k);
        if (!v) {
            v = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(build(lookIndex, outfit, pose, app));
            if (cache.size > 120) cache.clear();
            cache.set(k, v);
        }
        return v;
    }
    const hairStyles = [['long', 'Tóc dài gợn sóng'], ['bob', 'Tóc bob ngang vai'], ['bun', 'Búi cao'], ['ponytail', 'Buộc đuôi ngựa'], ['short', 'Tóc ngắn'], ['spiky', 'Tóc vuốt dựng'], ['side', 'Rẽ ngôi lịch lãm']];
    const hairColors = [['#2e2621', 'Đen'], ['#5b3b27', 'Nâu sẫm'], ['#8a5a3a', 'Nâu hạt dẻ'], ['#b07a45', 'Nâu sáng'], ['#8d8b86', 'Muối tiêu']];
    return { url, build, looks, hairStyles, hairColors, poses: ['stand', 'walk', 'sit', 'reach', 'lie', 'cover', 'sleep', 'wake', 'shower', 'change'] };
})();
