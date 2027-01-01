(function () {
  const CONTAINER_ID = 'ggl-random-promo-slot';
  const CATALOG_PATH = '/p/recommended-glucose-monitoring-products.html';
  const JSON_URL = 'https://' + 'nomuglucose.github.io/my-pin-site/blog-widgets/products.json';

  // 1. カタログ固定ページでは中段カードを非表示（処理終了）
  if (window.location.pathname.indexOf(CATALOG_PATH) !== -1) return;

  const container = document.getElementById(CONTAINER_ID);
  if (!container) return;

  // XSS対策用エスケープ
  const esc = (str) => String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));

  // 2. スタイル注入（レスポンシブ対応・枠内画像収容）
  const style = document.createElement('style');
  style.textContent = `
    .ggl-card { display: flex; gap: 16px; border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; background: #fff; margin: 16px 0; align-items: flex-start; }
    .ggl-card-img-wrap { flex: 0 0 140px; max-width: 140px; text-align: center; }
    .ggl-card-img-wrap img { width: 100%; height: auto; max-height: 140px; object-fit: contain; border-radius: 4px; display: block; }
    .ggl-ai-badge { font-size: 10px; color: #666; background: #f4f4f4; padding: 3px 6px; border-radius: 4px; margin-top: 6px; line-height: 1.3; }
    .ggl-card-body { flex: 1; min-width: 0; }
    .ggl-cat { display: inline-block; font-size: 11px; font-weight: bold; color: #0066c0; background: #eef6fc; padding: 2px 8px; border-radius: 12px; margin-bottom: 6px; }
    .ggl-title { font-size: 16px; font-weight: bold; margin: 0 0 6px; color: #111; }
    .ggl-desc { font-size: 13px; color: #333; margin: 0 0 8px; line-height: 1.5; }
    .ggl-note { font-size: 12px; color: #555; background: #fafafa; border-left: 3px solid #ccc; padding: 6px 10px; margin-bottom: 12px; }
    .ggl-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .ggl-cta { display: inline-block; background: #ffd814; border: 1px solid #fcd200; color: #0f1111 !important; font-weight: bold; font-size: 13px; padding: 8px 16px; border-radius: 20px; text-decoration: none; }
    .ggl-cta:hover { background: #f7ca00; }
    .ggl-catalog-link { font-size: 13px; color: #0066c0; text-decoration: underline; }
    @media (max-width: 600px) {
      .ggl-card { flex-direction: column; }
      .ggl-card-img-wrap { flex: none; max-width: 100%; width: 100%; }
      .ggl-card-img-wrap img { max-height: 180px; margin: 0 auto; }
    }
  `;
  document.head.appendChild(style);

  // 3. キャッシュバスター付きでJSON取得（10分単位でキャッシュ更新）
  const cacheBuster = Math.floor(Date.now() / 600000);
  fetch(`${JSON_URL}?v=${cacheBuster}`)
    .then((res) => {
      if (!res.ok) throw new Error('Network error');
      return res.json();
    })
    .then((items) => {
      const activeItems = items.filter((item) => item && item.active === true);
      if (activeItems.length === 0) return;

      const picked = activeItems[Math.floor(Math.random() * activeItems.length)];

      container.innerHTML = `
        <div class="ggl-card">
          <div class="ggl-card-img-wrap">
            <img src="${esc(picked.image_url)}" alt="${esc(picked.title)}" loading="lazy" />
            <div class="ggl-ai-badge">Illustrative AI-generated mockup image</div>
          </div>
          <div class="ggl-card-body">
            <span class="ggl-cat">${esc(picked.category)}</span>
            <h4 class="ggl-title">${esc(picked.title)}</h4>
            <p class="ggl-desc">${esc(picked.description)}</p>
            ${picked.log_note ? `<div class="ggl-note"><strong>Log Note:</strong> ${esc(picked.log_note)}</div>` : ''}
            <div class="ggl-actions">
              <a href="${esc(picked.affiliate_url)}" class="ggl-cta" target="_blank" rel="nofollow sponsored noopener">View on Amazon (Paid link)</a>
              <a href="${CATALOG_PATH}" class="ggl-catalog-link">Explore All Recommended Products &rarr;</a>
            </div>
          </div>
        </div>
      `;
    })
    .catch((err) => {
      console.warn('[GGL Promo Widget] Fallback triggered:', err);
      container.innerHTML = `<p style="margin:12px 0;"><a href="${CATALOG_PATH}">Explore Recommended Glucose Management Products on This Blog &rarr;</a></p>`;
    });
})();
