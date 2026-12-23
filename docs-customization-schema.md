# 📐 Đặc tả Cấu trúc Dữ liệu JSON, Ảnh Chân dung & Logo (`docs-customization-schema.md`)

Toàn bộ nội dung hiển thị của Portfolio được quản lý tập trung tại 2 file ngôn ngữ có cấu trúc đối xứng 1:1:
- Tiếng Việt: `src/locales/vi.json`
- Tiếng Anh: `src/locales/en.json`

Tài liệu này mô tả chi tiết từng khối dữ liệu, quy ước định dạng thông minh, cách **cập nhật ảnh chân dung buồng lái Starship**, **upload hoặc tự động generate Logo Favicon SVG**, và **cấu hình chữ 3D WebGL** để lập trình viên hoặc AI Agent (**ChatGPT / Claude / Cursor / Antigravity**) ánh xạ chính xác từ CV mà không cần sửa mã nguồn React.

> ⚠️ **Giấy phép ([`LICENSE`](./LICENSE) — `CC-BY-NC-4.0`)**: Dự án chỉ được phép sử dụng cho **mục đích cá nhân phi thương mại**.

---

## 1. Quy ước Định dạng Thông minh (Smart Formatting)

1. **Tô sáng từ khóa tự động (`**từ khóa**`)**:
   - Trong các đoạn văn mô tả (`scenes.opening.subtitle`, `scenes.about.subtitle`, `scenes.works.subtitle`, `scenes.experience.subtitle`), mọi cụm từ đặt trong cặp dấu sao kép `**như thế này**` sẽ được component `RichText.jsx` tự động chuyển thành thẻ `<strong>` nổi bật trên nền tối mà không cần chèn HTML thô.
2. **Biến đếm số lượng dự án tự động (`{count}`)**:
   - Trường `ui.showAllTemplate` (ví dụ: `"Xem toàn bộ {count} hệ thống"` hoặc `"Explore all {count} systems"`) sẽ tự động thay `{count}` bằng tổng số dự án thực tế trong danh mục đang chọn.
3. **Bộ lọc dự án động (`scenes.works.filters` + `group`)**:
   - Số lượng hiển thị trên từng nút tab lọc `(N)` được tính toán tự động theo thời gian thực dựa trên số phần tử trong `scenes.works.items` có cùng giá trị `"group"`.

---

## 2. Thông tin Định danh, CV & Logo Thương hiệu (`meta`)

```json
"meta": {
  "lang": "vi",
  "siteTitle": "Họ và Tên — Kỹ sư AI & Kiến trúc sư Backend",
  "description": "Mô tả ngắn chuẩn SEO cho portfolio cá nhân.",
  "wordmark": "TENBAN",
  "wordmarkAccent": ".",
  "favicon": "/favicon.svg",
  "cvUrl": "/cv.pdf",
  "email": "youremail@gmail.com",
  "phone": "09xx xxx xxx",
  "websiteUrl": "https://yourdomain.com",
  "githubUrl": "https://github.com/your-username",
  "linkedinUrl": "https://linkedin.com/in/your-profile",
  "location": "Hà Nội, Việt Nam"
}
```
- Khi người dùng chuyển đổi ngôn ngữ `VI / EN` trên thanh Header, `LanguageContext.jsx` tự động cập nhật `<html lang>`, `document.title`, `<meta name="description">` và `<link rel="icon">` theo khối `meta`.
- **Xử lý Logo / Favicon (`meta.favicon` & `public/favicon.svg`)**:
  - **Upload logo riêng**: Lưu file `.svg` / `.png` vào `public/` và cập nhật `meta.favicon` cùng thẻ `<link rel="icon">` trong `index.html`.
  - **AI tự động Generate Logo SVG**: Thiết kế file vector `public/favicon.svg` (`viewBox="0 0 120 120"`, nền squircle `rx="28"` phong cách Liquid Glass / Cyber-AI) mang 2–3 chữ cái viết tắt tên của bạn, đồng thời đặt `meta.wordmark` thành tên thương hiệu không dấu viết hoa (ví dụ `"HOANGDIEU"`).
- **Class logo dùng chung (`portfolio-logo`)**: Logo hiển thị trên trang (icon ảnh `<img>`/`<svg>`, không phải chữ wordmark) luôn mang class `portfolio-logo`. Đây là quy ước logo dùng chung của Portfolio V4: khi template chạy trong V4, host điều khiển mọi `.portfolio-logo` (có video thì bấm logo luôn mở video giới thiệu; khách chưa xem thì sau khi trang tải xong logo lắc lư kèm bong bóng "click me !!!"). Khi đổi hoặc thêm logo, giữ class này; chạy standalone thì class không có tác dụng. Icon dùng ảnh raster (`meta.logoSrc`, mặc định `logo-cf.webp`), không dùng SVG có filter vì Safari/iOS làm nhoè. Màn loading giữ class `portfolio-preloader` để host biết khi nào trang đã sẵn sàng.
- **Xử lý File CV (`meta.cvUrl`)**: Copy file CV PDF vào `public/cv.pdf` và đặt `"cvUrl": "/cv.pdf"` (hoặc điền URL Google Drive / S3 công khai).

---

## 3. Nhãn Giao diện, Màn hình Khởi động & Thanh Điều hướng (`ui`)

```json
"ui": {
  "talkLabel": "Liên hệ",
  "cvShortLabel": "CV PDF",
  "switchLangAria": "Chuyển đổi ngôn ngữ",
  "toggleMenuAria": "Mở trình đơn điều hướng",
  "selectedWorkTag": "DỰ ÁN TIÊU BIỂU",
  "neutronSectorTag": "SAO NEUTRON // CHI TIẾT HỆ THỐNG",
  "orbitBackLabel": "Quay lại",
  "rolePrefix": "Vai trò:",
  "closeModalLabel": "Đóng",
  "backToStageLabel": "Quay lại",
  "viewProjectLabel": "Xem dự án",
  "dossierSysPrefix": "SYS",
  "dossierEscHint": "ESC",
  "dossierImpactLabel": "THÔNG SỐ ĐẠT ĐƯỢC",
  "dossierSpecsLabel": "KIẾN TRÚC & TRIỂN KHAI",
  "dossierStackLabel": "CÔNG NGHỆ LÕI",
  "showAllTemplate": "Xem toàn bộ {count} hệ thống",
  "showLessLabel": "Thu gọn danh sách",
  "prevPageAria": "Trang trước",
  "nextPageAria": "Trang tiếp theo",
  "hud": {
    "signalTag": "TENBAN // AI × EXECUTION",
    "bootCommand": "$ init tenban-studio --gpu-particles 30000 --showreel",
    "bootStatus": "ĐỒNG BỘ HẠT 3D & PIPELINE ĐỒ HỌA",
    "bootOnline": "[ OK ] HỆ THỐNG SẴN SÀNG",
    "tempoLabel": "120 BPM — 4/4",
    "lockActive": "LOCK ●",
    "lockSeek": "ACQ ○",
    "scanPrefix": "SCAN",
    "replayAria": "Phát lại hiệu ứng chuyển chữ",
    "fxModes": [
      "FX 01 // SHUTTER WIPE",
      "FX 02 // RUST-WASM 3D LENS ZOOM",
      "FX 03 // SLICE + 3D SLAM",
      "FX 04 // 3D SPIRAL RIBBON",
      "FX 05 // ECHO + MONOLITH ↑↓",
      "FX 06 // CORE CONVERGE + HOVER-FRAME",
      "FX 07 // ZIPPER + HORIZON BEAM"
    ]
  },
  "nav": [
    { "label": "Mở đầu", "hash": "#home" },
    { "label": "Giới thiệu", "hash": "#about" },
    { "label": "Dự án", "hash": "#solutions" },
    { "label": "Chuyên môn", "hash": "#expertise" },
    { "label": "Sự nghiệp & Giải thưởng", "hash": "#journey" },
    { "label": "Liên hệ", "hash": "#contacts" }
  ]
}
```
- **Lưu ý**: Giữ nguyên mảng `fxModes` gồm đúng **7 phần tử** tương ứng với 7 Scene và giữ nguyên các giá trị `hash` (`#home`, `#about`, `#solutions`, `#expertise`, `#journey`, `#contacts`) trong `ui.nav`.

---

## 4. Scene 00 (`#home`) — Sân khấu Mở đầu & Buồng lái Chân dung (`scenes.opening`)

```json
"opening": {
  "avatarCard": {
    "src": "/images/user.png",
    "alt": "Họ và Tên — Chức danh",
    "hudCode": "BRIDGE // CMD-01",
    "hudSync": "SYNC 99.8%",
    "pilotLabel": "CMDR // HỌ VÀ TÊN",
    "statusBadge": "BIO-LOCK",
    "standbyLabel": "ĐANG KHÓA TÍN HIỆU",
    "backCoreTag": "LÕI TÀU VŨ TRỤ // ID-01",
    "replaySpinAria": "Xoay màn hình buồng lái ảnh đại diện"
  },
  "eyebrow": "HỌ VÀ TÊN · CHỨC DANH @ TÊN CÔNG TY",
  "titleOutline": "KIẾN TẠO",
  "titleSolid": "HỆ THỐNG",
  "titleLine2": "AI THỰC CHIẾN",
  "subtitle": "Tại **Công ty**, tôi thiết kế và vận hành **hệ thống AI** và **kiến trúc Backend** ở quy mô sản xuất.",
  "ctaPrimary": "Khám phá Dự án",
  "ctaPrimaryTarget": "#solutions",
  "ctaSecondary": "Hồ sơ CV (PDF)"
}
```
- **Ảnh chân dung (`avatarCard.src`)**: Lưu ảnh tại `public/images/user.png` (tỷ lệ ngang `16:10` hoặc `16:9` trên Desktop; trên Mobile hệ thống tự động đóng khung thành huy hiệu tròn căn giữa khuôn mặt).
- **Tiêu đề chính 1 hàng ngang**: `titleOutline`, `titleSolid` và `titleLine2` ghép thành khẩu hiệu mở đầu ngắn gọn, mạnh mẽ (tổng cộng khoảng 3–5 từ ngắn để vừa vặn trên 1 dòng màn hình lớn).

---

## 5. Scene 01 (`#manifesto`) — Tuyên ngôn Chữ 3D Rust-Wasm Lens Zoom-Out (`scenes.manifesto`)

Phân cảnh này vẽ từng ký tự lên bộ đệm `2048×2048` Retina Atlas và bắn các ký tự 3D từ phía sau camera vào mặt phẳng tiêu cự bằng nhân vật lý Rust (`rust-core/src/manifesto.rs`):

```json
"manifesto": {
  "ariaLabel": "Câu tuyên ngôn đầy đủ dành cho trình đọc màn hình (Screen Reader).",
  "vfLeft": "RUST-WASM // 01 TUYÊN NGÔN",
  "vfBadges": ["WASM32 VẬT LÝ", "GLSL TÁN SẮC", "60FPS INSTANCED"],
  "vfRight": "ANAMORPHIC 2.39:1",
  "interactiveHint": "DI CHUỘT SOI THẤU KÍNH 3D · CLICK TẠO SÓNG XUNG KÍCH",
  "shockBtn": "⚡ XUNG KÍCH",
  "replayBtn": "↻ PHÁT LẠI",
  "row1Solid": "MICROSERVICES PYTHON",
  "row1Op": "×",
  "row1Outline": "MULTI-AGENT",
  "row2Tag": "+",
  "row2Solid": "VECTOR RAG TỐC ĐỘ CAO",
  "kpiGoldVal": ">90%",
  "kpiGoldTitle": "CHI PHÍ LLM API",
  "kpiGoldSub": "TỐI ƯU SEMANTIC CACHE",
  "kpiCyanVal": "<2.0s",
  "kpiCyanTitle": "ĐỘ TRỄ PHẢN HỒI",
  "kpiCyanSub": "CHUẨN VẬN HÀNH P99",
  "statement": "Bản tóm tắt tuyên ngôn dạng văn bản đầy đủ."
}
```
- **Quy tắc độ dài vàng để chữ 3D không bị nhỏ**:
  - `row1Solid` & `row1Outline`: Viết IN HOA, mỗi trường từ **10–22 ký tự** (ví dụ: `"PYTHON MICROSERVICES"` × `"MULTI-AGENT"`).
  - `row2Solid`: Viết IN HOA, từ **12–25 ký tự** (ví dụ: `"HIGH-SPEED VECTOR RAG"`).
  - `kpiGoldVal` & `kpiCyanVal`: Chỉ số định lượng ngắn từ **3–6 ký tự** (ví dụ: `">90%"`, `"<2.0s"`, `"99.9%"`, `"10M+"`). Hệ thống hỗ trợ đầy đủ dấu tiếng Việt trên mọi ký tự.

---

## 6. Scene 02 (`#about`) & Scene 04 (`#expertise`) — Giới thiệu & Kiến trúc

- **`scenes.about`**:
  - `titleOutline` + `titleSolid`: Tiêu đề lớn (ví dụ: `"KỸ SƯ"` + `"AI"` / `"AI"` + `"ENGINEER"`).
  - `metrics`: Mảng gồm **4 thẻ chỉ số** (`{ "prefix": "Mô tả ngắn", "value": "13+ Dự án" }`).
  - `aiStack`: Mảng **8–14 từ khóa công nghệ cốt lõi** hiển thị dạng thẻ pill.
- **`scenes.architecture`**:
  - `marqueeLabel`: Dòng chữ lớn chạy ngang phía sau.
  - `pillars`: Mảng gồm **4 trụ cột chuyên môn**, mỗi phần tử gồm `code` (`"01 / ..."`), `title`, `stack` (ngăn cách bởi dấu `·`), và `desc`.

---

## 7. Scene 03 (`#solutions`) — Dự án Tiêu biểu & Dải Xoắn Ốc 3D (`scenes.works`)

```json
"works": {
  "eyebrow": "03 / DỰ ÁN TIÊU BIỂU (2022—2026)",
  "titleSolid": "DỰ ÁN",
  "titleOutline": "TIÊU BIỂU",
  "subtitle": "Mô tả tổng quan có hỗ trợ **in đậm** từ khóa.",
  "orbitHint": "KÉO XOAY DẢI 3D · CHỌN ĐỂ XEM CHI TIẾT",
  "initialVisibleCount": 6,
  "filters": [
    { "id": "all", "label": "Tất cả" },
    { "id": "agent", "label": "Multi-Agent & LLM" },
    { "id": "rag", "label": "RAG & Tri thức" },
    { "id": "backend", "label": "Backend, Vision & IoT" }
  ],
  "items": [
    {
      "id": "project-slug",
      "group": "agent",
      "en": "MULTI-AGENT / ADS",
      "title": "Tên Dự Án",
      "category": "LangGraph · FastAPI · Next.js · Milvus",
      "role": "Vai trò của bạn @ Công ty",
      "badge": "MULTI-AGENT / ADS",
      "link": "https://link-demo-hoac-github.com",
      "ctaLabel": "XEM DỰ ÁN ↗",
      "metrics": "Kết quả nổi bật nhất (1 dòng tóm tắt)",
      "description": "Mô tả bài toán, kiến trúc giải pháp và tác động thực tế (2–3 câu).",
      "highlights": [
        "Điểm nhấn kỹ thuật / kiến trúc thứ 1.",
        "Điểm nhấn tối ưu hiệu năng / kết quả định lượng thứ 2."
      ],
      "stack": ["LangGraph", "FastAPI", "Next.js", "Milvus", "Docker"]
    }
  ]
}
```
- Phần tử đầu tiên trong `filters` bắt buộc có `"id": "all"`. Các dự án trong `items` gán trường `"group"` trùng với một trong các `id` còn lại của `filters` (bạn có thể đổi sang `"frontend"`, `"mobile"`, `"data"`, `"cloud"`... tùy theo ngành nghề trong CV).
- Khi bấm vào một dự án trên dải xoắn ốc 3D, ngăn kéo hồ sơ kỹ thuật (`ProjectDetailDrawer`) sẽ trượt mở cùng hiệu ứng lõi **Sao Neutron** hiển thị đầy đủ `metrics`, `description`, `highlights`, `stack` và nút mở `link`.

---

## 8. Scene 05 (`#journey`) — Kinh nghiệm & Tủ Giải thưởng Hologram (`experience` & `credentials`)

- **`scenes.experience`**:
  - `deckUi`: Nhãn điều khiển bộ bài sự nghiệp (`railLabel`, `stepLabel`, `nextLabel`, `eduShortTag`, `academicRoleTag`, `eduFocusTag`).
  - `items`: Mảng các công ty/chặng đường làm việc theo thứ tự từ mới nhất đến cũ nhất (`period`, `role`, `company`, `project`, `summary`).
- **`scenes.credentials`**:
  - `vaultUi`: Nhãn điều khiển tủ Hologram (`vaultTag`, `serialPrefix`, `verifiedStamp`, `inspectHint`).
  - `education`: Học vấn chính (`period`, `school`, `degree`, `detail`).
  - `awards`: Mảng giải thưởng / chứng chỉ chuyên môn, mỗi phần tử gồm:
    ```json
    {
      "year": "2026",
      "title": "Tên Giải thưởng hoặc Chứng chỉ",
      "issuer": "Đơn vị Cấp / Tổ chức",
      "badge": "FIRST PRIZE · CHAMPION",
      "serial": "CERT-2026-01"
    }
    ```
    *(Nếu CV không có giải thưởng thi đấu, có thể điền các chứng chỉ quốc tế như AWS, GCP, IELTS, TOEIC, học bổng hoặc danh hiệu nhân viên xuất sắc).*

---

## 9. Scene 06 (`#contacts`) & Cách thêm Ngôn ngữ thứ 3

- **`scenes.contact`**: Chứa `kicker`, `cvLabel`, `copyEmailLabel`, `copiedEmailLabel`, tiêu đề 3 cột chân trang (`footerLocationTitle`, `footerLocationName`, `footerDirectTitle`, `footerSocialTitle`), mảng `socials` (`{ "name": "GitHub", "url": "..." }`) và dòng `copyright`. Địa chỉ email, số điện thoại và vị trí tự động lấy từ khối `meta`.
- **Thêm ngôn ngữ thứ 3 (ví dụ Tiếng Nhật `ja.json`)**:
  1. Nhân bản `src/locales/en.json` thành `src/locales/ja.json` và dịch toàn bộ giá trị chuỗi (`"lang": "ja"`).
  2. Mở `src/context/LanguageContext.jsx`, import `jaData` và thêm `ja: jaData` vào hằng số `LOCALES` — nút chuyển ngôn ngữ trên thanh Header sẽ tự động xoay vòng qua tất cả ngôn ngữ được khai báo.
