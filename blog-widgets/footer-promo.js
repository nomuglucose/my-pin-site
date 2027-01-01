
(function () {
  'use strict';

  const CONTAINER_ID = 'ggl-random-promo-slot';
  const CATALOG_PATH = '/p/recommended-glucose-monitoring-products.html';
  const JSON_URL = 'https://nomuglucose.github.io/my-pin-site/blog-widgets/products.json';

  // カタログ固定ページでは商品カードを表示しない
  if (window.location.pathname.indexOf(CATALOG_PATH) !== -1) return;

  const container = document.getElementById(CONTAINER_ID);

  if (!container) {
    console.warn('[GGL Promo] Container not found');
    return;
  }

  // HTMLエスケープ
  const esc = (str) => String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));

  // CSS
  const style = document.createElement('style');

  style.textContent = `
    .ggl-card {
      display: flex;
      gap: 16px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
      background: #fff;
      margin: 16px 0;
      align-items: flex-start;
    }

    .ggl-card-img-wrap {
      flex: 0 0 140px;
      max-width: 140px;
      text-align: center;
    }

    .ggl-card-img-wrap img {
      width: 100%;
      height: 140px;
      object-fit: contain;
      border-radius: 4px;
      display: block;
    }

    .ggl-ai-badge {
      font-size: 10px;
      color: #666;
      background: #f4f4f4;
      padding: 4px 6px;
      border-radius: 4px;
      margin-top: 6px;
      line-height: 1.4;
    }

    .ggl-image-error {
      padding: 20px 5px;
      background: #f5f5f5;
      color: #777;
      font-size: 12px;
    }

    .ggl-card-body {
      flex: 1;
      min-width: 0;
    }

    .ggl-cat {
      display: inline-block;
      font-size: 11px;
      font-weight: bold;
      color: #0066c0;
      background: #eef6fc;
      padding: 2px 8px;
      border-radius: 12px;
      margin-bottom: 6px;
    }

    .ggl-title {
      font-size: 16px;
      font-weight: bold;
      margin: 0 0 6px;
      color: #111;
    }

    .ggl-desc {
      font-size: 13px;
      color: #333;
      margin: 0 0 8px;
      line-height: 1.5;
    }

    .ggl-note {
      font-size: 12px;
      color: #555;
      background: #fafafa;
      border-left: 3px solid #ccc;
      padding: 6px 10px;
      margin-bottom: 12px;
    }

    .ggl-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }

    .ggl-cta {
      display: inline-block;
      background: #ffd814;
      border: 1px solid #fcd200;
      color: #0f1111 !important;
      font-weight: bold;
      font-size: 13px;
      padding: 8px 16px;
      border-radius: 20px;
      text-decoration: none;
    }

    .ggl-catalog-link {
      font-size: 13px;
      color: #0066c0;
      text-decoration: underline;
    }

    @media (max-width: 600px) {
      .ggl-card {
        flex-direction: column;
      }

      .ggl-card-img-wrap {
        flex: none;
        max-width: 100%;
        width: 100%;
      }

      .ggl-card-img-wrap img {
        max-height: 180px;
        margin: 0 auto;
      }
    }
  `;

  document.head.appendChild(style);

  // エラー時のカタログ導線
  function showFallback() {
    container.innerHTML = `
      <p style="margin:12px 0;">
        <a href="${CATALOG_PATH}">
          Explore Recommended Products →
        </a>
      </p>
    `;
  }

  // 商品カード生成
  function renderProduct(p) {
    container.innerHTML = `
      <div class="ggl-card">

        <div class="ggl-card-img-wrap">
          <div id="ggl-image-container"></div>

          <div class="ggl-ai-badge">
            Illustrative AI-generated mockup image
          </div>
        </div>

        <div class="ggl-card-body">

          <span class="ggl-cat">
            ${esc(p.category)}
          </span>

          <h4 class="ggl-title">
            ${esc(p.title)}
          </h4>

          <p class="ggl-desc">
            ${esc(p.description)}
          </p>

          ${
            p.log_note
              ? `<div class="ggl-note">
                   <strong>Log Note:</strong>
                   ${esc(p.log_note)}
                 </div>`
              : ''
          }

          <div class="ggl-actions">

            <a
              href="${esc(p.product_url)}"
              class="ggl-cta"
              target="_blank"
              rel="sponsored nofollow noopener"
            >
              ${esc(p.button_text || 'View on Amazon')}
              (Paid link)
            </a>

            <a
              href="${CATALOG_PATH}"
              class="ggl-catalog-link"
            >
              Explore All Recommended Products →
            </a>

          </div>

        </div>

      </div>
    `;

    // 画像要素を作成
    const imageContainer =
      document.getElementById('ggl-image-container');

    if (!imageContainer) {
      console.error('[GGL Promo] Image container not found');
      return;
    }

    const img = document.createElement('img');

    img.alt = p.image_alt || p.title;
    img.loading = 'eager';

    // 画像読み込み成功
    img.onload = function () {
      console.log('[GGL Promo] Image loaded:', p.image);
    };

    // 画像読み込みエラー
    img.onerror = function () {
      imageContainer.innerHTML = '';

      const fallback = document.createElement('div');
      fallback.className = 'ggl-image-error';
      fallback.textContent = 'Product illustration unavailable';

      imageContainer.appendChild(fallback);

      console.error('[GGL Promo] Image load failed:', p.image);
    };

    // イベント登録後に画像URLを設定
    img.src = p.image;

    imageContainer.appendChild(img);

    console.log('[GGL Promo] Displayed:', p.id);
    console.log('[GGL Promo] Image URL:', p.image);
  }

  // JSON取得
  const cacheBuster = Date.now();

  fetch(`${JSON_URL}?v=${cacheBuster}`, {
    cache: 'no-store'
  })
    .then((res) => {
      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }

      return res.json();
    })

    .then((items) => {

      if (!Array.isArray(items)) {
        throw new Error('Invalid JSON format');
      }

      // active=true かつ画像・商品URLが有効な商品だけ抽選
      const activeItems = items.filter((item) =>
        item &&
        item.active === true &&
        item.title &&
        item.image &&
        item.product_url
      );

      console.log(
        '[GGL Promo] Active products:',
        activeItems.length
      );

      if (activeItems.length === 0) {
        throw new Error('No valid active products');
      }

      // ランダム抽選
      const picked =
        activeItems[Math.floor(Math.random() * activeItems.length)];

      renderProduct(picked);

    })

    .catch((err) => {

      console.error('[GGL Promo] ERROR:', err);

      showFallback();

    });

})();
