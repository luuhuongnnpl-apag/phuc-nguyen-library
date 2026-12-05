/* Hồ sơ đối chiếu do người duyệt xác nhận trên từng mục nội dung. */
const PnlCanCu = {
  form(review = {}) {
    return `<fieldset style="margin:8px 0;min-width:0"><legend>Đối chiếu căn cứ pháp lý</legend>
      <label style="display:block">Toàn văn · mỗi dòng ghi số hiệu | URL HTTPS | điều, khoản, điểm | hiệu lực và phiên bản
        <textarea data-pnl-sources rows="2" style="width:100%" aria-label="Danh mục toàn văn">${esc(review.sources || "")}</textarea></label>
      <label style="display:block">Đối chiếu từng nội dung với nguồn
        <textarea data-pnl-evidence rows="2" style="width:100%">${esc(review.evidence || "")}</textarea></label>
      <label style="display:block">Nguồn chưa truy cập được · ghi văn bản, URL và lý do
        <textarea data-pnl-blocked rows="2" style="width:100%">${esc(review.blocked || "")}</textarea></label>
      <p>Hồ sơ có thể đi cùng nội dung đã công bố. Chỉ ghi thông tin và đường dẫn được phép chia sẻ.</p>
      <label><input type="checkbox" data-pnl-read> Tôi đã đọc toàn văn từng nguồn và đối chiếu bản đang lưu.</label>
    </fieldset>`;
  },

  read(root) {
    return {
      sources: root.querySelector("[data-pnl-sources]").value.trim(),
      evidence: root.querySelector("[data-pnl-evidence]").value.trim(),
      blocked: root.querySelector("[data-pnl-blocked]").value.trim(),
      read: root.querySelector("[data-pnl-read]").checked,
      reviewedAt: new Date().toISOString(),
    };
  },

  bind(root) {
    const checkbox = root.querySelector("[data-pnl-read]");
    root.addEventListener("input", event => {
      if (event.target !== checkbox) checkbox.checked = false;
    });
  },

  valid(review) {
    return !!(review?.read === true && review.reviewedAt && !review.blocked
      && typeof review.evidence === "string" && review.evidence.trim()
      && typeof review.sources === "string" && review.sources.trim() && review.sources.split("\n").every(line => {
        const [number, address, locator, version, ...extra] = line.split("|").map(value => value.trim());
        if (!number || !address || !locator || !version || extra.length) return false;
        try {
          const url = new URL(address);
          return url.protocol === "https:" && url.hostname && !url.username && !url.password;
        } catch {
          return false;
        }
      }));
  },

  error(review) {
    return review.blocked ? "Chờ toàn văn: " + review.blocked
      : "Cần đủ số hiệu, đường dẫn toàn văn, vị trí, hiệu lực, nội dung đối chiếu và xác nhận đã đọc.";
  },
};
