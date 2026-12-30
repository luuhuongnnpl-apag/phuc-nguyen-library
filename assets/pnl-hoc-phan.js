/* Quyền xem học liệu. Thành viên lớp, bài nộp, điểm và đề thi vẫn kiểm tra riêng. */
window.PNLHocPhan = (() => {
  const ids = list => Array.isArray(list) ? [...new Set(list.filter(id =>
    typeof id === "string" && id && id !== "*" && !id.includes("/")))] : [];
  const extra = account => ids(account?.hpBoSung);
  function byClass(l, catalog) {
    if (!l) return [];
    if (Array.isArray(l.hps) && l.hps.length) return ids(l.hps);
    if (l.hocPhan === "nh") return ids([l.deNh?.hp]);
    const id = l.hocPhan === "luat-dan-su-tu-luan" ? "luat-dan-su" : l.hocPhan;
    return catalog.some(c => c.id === id) ? ids([id]) : [];
  }
  function sources(account, classes, catalog) {
    const result = new Map();
    for (const l of classes) {
      for (const id of byClass(l, catalog)) {
        if (!result.has(id)) result.set(id, []);
        result.get(id).push(l.id);
      }
    }
    for (const id of extra(account)) if (!result.has(id)) result.set(id, []);
    return result;
  }
  async function refresh(fs, saved, catalog) {
    const id = saved.code.slice(3);
    if (!/^SV-[0-9A-Z]{4,16}$/.test(saved.code)) throw Error("Phiên không hợp lệ");
    const get = path => fs.doc(path).get({source:"server"});
    const account = (await get("pnl_tk/" + id)).data();
    if (!account) throw Error("Tài khoản không còn tồn tại");
    const classes = await Promise.all(ids(account.lop).map(async ma => {
      const d = await get("pnl_dg_lop/" + ma);
      return d.exists ? {...d.data(), id:ma} : null;
    }));
    const assigned = sources(account,classes,catalog);
    return {...saved, courses:[...assigned.keys()],courseClasses:Object.fromEntries(assigned),checkedAt:Date.now()};
  }
  return {extra, byClass, sources, refresh};
})();
