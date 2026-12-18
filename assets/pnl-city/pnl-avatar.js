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

    const hairBack = (l) => ({
        long: '<path fill="' + l.hair + '" d="M24,60C20,30 40,17 60,17C82,17 100,30 96,60C101,92 104,122 95,142C89,133 88,121 89,104L31,104C32,121 31,133 25,142C16,122 19,92 24,60Z"/>',
        bob: '<path fill="' + l.hair + '" d="M25,60C22,30 40,19 60,19C80,19 98,30 95,60C98,77 99,92 93,101L27,101C21,92 22,77 25,60Z"/>',
        bun: '<circle cx="60" cy="19" r="12" fill="' + l.hair + '"/>',
        ponytail: '<path fill="' + l.hair + '" d="M82,28C106,30 112,66 100,104C96,86 92,62 82,44Z"/><circle cx="86" cy="30" r="5" fill="#c4544c"/>'
    })[l.style] || '';

    const hairFront = (l) => ({
        short: 'M27,60C24,30 42,21 60,21C80,21 96,30 93,60C90,50 86,44 80,42C74,46 64,47 56,44C48,48 40,48 34,46C31,50 29,55 27,60Z',
        spiky: 'M27,58C24,34 36,22 46,22L50,13L56,21L62,11L68,21L76,14L78,24C90,28 96,38 93,58C90,48 84,42 76,40C66,46 50,46 38,44C33,48 30,52 27,58Z',
        side: 'M27,60C24,32 42,22 60,22C80,22 96,31 93,60C91,49 86,42 78,39C70,43 58,44 48,40C40,44 33,50 27,60Z'
    })[l.style] || 'M26,64C22,32 42,21 60,21C80,21 98,32 94,64C90,52 84,44 76,40C70,48 56,52 44,46C38,52 32,58 26,64Z';

    function head(l, o = {}) {
        const dx = o.look || 0, closed = o.closed;
        const eye = x => closed
            ? '<path d="M' + (x - 5) + ',65Q' + x + ',69 ' + (x + 5) + ',65" stroke="' + EYE + '" stroke-width="2" fill="none" stroke-linecap="round"/>'
            : '<ellipse cx="' + x + '" cy="64" rx="5.2" ry="6.6" fill="' + EYE + '"/><ellipse cx="' + x + '" cy="65.5" rx="3.4" ry="4.3" fill="#7a4b33"/><circle cx="' + (x - 1.6) + '" cy="61.6" r="1.9" fill="#fff"/>';
        let s = '<circle cx="27" cy="64" r="6" fill="' + SKIN + '"/><circle cx="93" cy="64" r="6" fill="' + SKIN + '"/>'
            + '<ellipse cx="60" cy="60" rx="33" ry="31" fill="' + SKIN + '"/>'
            + '<ellipse cx="' + (41 + dx) + '" cy="74" rx="5" ry="2.8" fill="#f3a39b" opacity=".55"/><ellipse cx="' + (79 + dx) + '" cy="74" rx="5" ry="2.8" fill="#f3a39b" opacity=".55"/>'
            + eye(47 + dx) + eye(73 + dx)
            + '<path d="M' + (42 + dx) + ',53Q47,50 ' + (52 + dx) + ',53M' + (68 + dx) + ',53Q73,50 ' + (78 + dx) + ',53" stroke="' + LINE + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
            + (o.mouth === 'o' ? '<ellipse cx="' + (60 + dx) + '" cy="79" rx="2.6" ry="2" fill="#b0544c"/>' : '<path d="M' + (55 + dx) + ',77Q' + (60 + dx) + ',82 ' + (65 + dx) + ',77" stroke="#a04a42" stroke-width="1.8" fill="none" stroke-linecap="round"/>');
        if (l.older) s += '<path d="M' + (38 + dx) + ',70q2,3 0,6M' + (82 + dx) + ',70q-2,3 0,6" stroke="' + SKIN_SH + '" stroke-width="1.2" fill="none"/>';
        if (l.fem) s += '<circle cx="27" cy="71" r="2.2" fill="#fbf4e6" stroke="#d8c7a4" stroke-width=".6"/><circle cx="93" cy="71" r="2.2" fill="#fbf4e6" stroke="#d8c7a4" stroke-width=".6"/>';
        s += '<path fill="' + l.hair + '" d="' + hairFront(l) + '"/>';
        if (l.style === 'side') s += '<path d="M44,30Q50,36 48,42" stroke="#6f6d69" stroke-width="1.2" fill="none"/>';
        if (l.glasses && !closed) s += '<g fill="none" stroke="#5b4a3f" stroke-width="1.6"><circle cx="' + (47 + dx) + '" cy="64" r="9"/><circle cx="' + (73 + dx) + '" cy="64" r="9"/><path d="M' + (56 + dx) + ',63h8"/></g>';
        return s;
    }

    // Phần thân trên: tay, áo. side: 'arms' | 'lap' | 'reach' | 'none'
    function torso(o, arms) {
        const top = o.top, c = o.top === 'blazer' ? o.shirt : o.color;
        let s = '<rect x="54" y="86" width="12" height="12" fill="' + SKIN_SH + '"/>';
        const sleeve = o.top === 'blazer' ? o.jacket : o.top === 'robe' ? o.color : c;
        const shortSleeve = top === 'tee';
        const arm = (x, flip) => {
            const r = 'rotate(' + (flip ? -7 : 7) + ' ' + (x + 5.5) + ' 104)';
            return '<g transform="' + r + '"><rect x="' + x + '" y="101" width="11" height="' + (shortSleeve ? 17 : 44) + '" rx="5.5" fill="' + sleeve + '"/>'
                + (shortSleeve ? '<rect x="' + (x + 1) + '" y="114" width="9" height="32" rx="4.5" fill="' + SKIN + '"/>' : '')
                + '<circle cx="' + (x + 5.5) + '" cy="149" r="5.6" fill="' + SKIN + '"/></g>';
        };
        if (arms === 'arms' || arms === 'reach') s += arm(28, false);
        if (arms === 'arms') s += arm(81, true);
        s += '<path fill="' + c + '" d="M39,100Q60,94 81,100L84,150L36,150Z"/>';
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

    const STYLE = '<style>.walk .leg-a{animation:wa .5s ease-in-out infinite alternate}.walk .leg-b{animation:wa .5s ease-in-out infinite alternate-reverse}'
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
        const wrap = (body, w = 120, h = 220) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '">' + STYLE + body + '</svg>';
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
