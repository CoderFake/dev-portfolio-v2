# Real-Time Rust + WebGL 3D AI & Developer Portfolio Template (V2)

[![License: CC BY-NC 4.0](https://img.shields.io/badge/License-CC_BY--NC_4.0-lightgrey.svg)](./LICENSE)

Một template Portfolio 3D tương tác thời gian thực hiệu năng cao dành cho **AI Engineer, Software Engineer, Backend Architect & Creative Developer**. Toàn bộ nội dung song ngữ (**Tiếng Việt & Tiếng Anh**), thông tin định danh, màn hình buồng lái ảnh đại diện, tuyên ngôn 3D WebGL, dải dự án xoắn ốc, hành trình sự nghiệp và tủ giải thưởng đều được điều khiển tập trung qua **2 file JSON** (`src/locales/vi.json` & `src/locales/en.json`), giúp bạn chỉ cần **tải CV lên cho ChatGPT, Claude, Cursor hoặc Antigravity** để AI tự động trích xuất thông tin, cập nhật ảnh chân dung, tạo logo SVG, kiểm tra build và deploy thẳng lên **Vercel** qua Plugin / CLI.

---

## ✨ Tính năng nổi bật

- **100% JSON-Driven (Song ngữ VI / EN tức thì)**: Không cần can thiệp sâu vào mã nguồn React khi thay đổi hồ sơ cá nhân — chỉ cần cập nhật `src/locales/vi.json` và `src/locales/en.json` (hỗ trợ cú pháp nhấn mạnh `**in đậm**` tự động qua `RichText` và biến đếm động `{count}`).
- **Tự động hóa trọn gói với AI Agent (Thân thiện 100% với cả người dùng Non-Tech)**: Chỉ cần tải file CV lên, AI sẽ tự động lưu CV PDF vào `public/cv.pdf`, hỏi bạn tải ảnh chân dung lên màn hình buồng lái (`public/images/user.png`), tự động thiết kế (generate) Logo/Favicon SVG theo chữ cái viết tắt tên của bạn (`public/favicon.svg`), và **mặc định tự động chạy deploy lên Vercel** để trả về link web hoàn chỉnh.
- **Nhân vật lý Rust + WebAssembly (`portfolio_compute_core.wasm`)**:
  - Điều phối **30,000 hạt GPU 3D** (Desktop) / **15,000 hạt** (Mobile) biến hình mượt mà giữa 5 cấu trúc vũ trụ (`Space Rocket`, `Orbital Satellite`, `Neural Core`, `Planet Globe`, `Astronaut`), kết hợp **Sao Neutron Pulsar (Neutron Star)** và tia Hyperspace truyền bộ đệm `Float32Array` zero-copy trực tiếp sang GPU.
  - Vật lý lò xo giảm chấn Hooke's Law 60fps & thấu kính từ trường tương tác chuột được biên dịch sẵn ra nhị phân `public/wasm/portfolio_compute_core.wasm` (`~57 KB`), không yêu cầu cài Rust khi deploy.
- **Buồng lái Chân dung Vi mạch Tàu Vũ trụ (`StarshipAvatarPod`)**: Khung màn hình phi thuyền vát chéo 2 góc vi mạch phát sáng (tự động thu gọn thành huy hiệu quỹ đạo tròn trên Mobile) hiển thị ảnh chân dung của bạn kèm hiệu ứng quét quang học và xoay lật 3D.
- **7 Phân cảnh Sân khấu 3D Chuyển cảnh Điện ảnh (`useStageDirector` + GSAP)**:
  1. `#home` — **Scene 00 · Opening Stage**: Màn hình buồng lái Starship PCB + hiệu ứng chữ Shutter Wipe `ARCHITECT AI SYSTEMS` trên một hàng ngang sắc nét.
  2. `#manifesto` — **Scene 01 · Rust-Wasm 3D Lens Zoom-Out Manifesto**: Hệ thống chữ 3D Instanced WebGL lao từ phía sau ống kính vào mặt phẳng tiêu cự theo từng ký tự với tán sắc quang học GLSL RGB, thấu kính 3D bám theo chuột và nút kích nổ sóng xung kích `⚡ XUNG KÍCH`.
  3. `#about` — **Scene 02 · Engineer Profile & Impact**: Hiệu ứng chữ cắt lát 3D (`Slice + 3D Slam`), 4 thẻ chỉ số thành tựu thực chiến và dải công nghệ AI / Backend cốt lõi.
  4. `#solutions` — **Scene 03 · 3D Spiral Project Ribbon & Neutron Dossier**: Bộ lọc nhóm dự án tự động đếm số lượng `(N)`, dải băng dự án xoắn ốc 3D tương tác kéo xoay, và ngăn kéo hồ sơ chi tiết đồng bộ lõi Sao Neutron.
  5. `#expertise` — **Scene 04 · Architectural Monoliths**: Chữ chạy Kinetic Marquee khổ lớn kết hợp 4 trụ cột kiến trúc hệ thống (`Multi-Agent & RAG`, `Python Microservices`, `Vector DB & Queue`, `AI/ML & Cloud`).
  6. `#journey` — **Scene 05 · Hover-Frame Career Deck & Hologram Trophy Vault**: Khung ván trượt ánh sáng bay ra từ lõi trung tâm tách làm 2 nửa: Bộ bài kinh nghiệm làm việc (`ChronoStackDeck`) & Tủ cúp/chứng nhận Hologram xác thực (`HoloTrophyVault`).
  7. `#contacts` — **Scene 06 · Horizon Contact Portal**: Hiệu ứng chữ Zipper email khổ lớn, nút sao chép email 1 chạm, tải CV PDF và 3 cột thông tin liên hệ.
- **Đồng bộ URL Fragment 2 chiều (`#home` .. `#contacts`)**: Tự động cập nhật `#hash` trên thanh địa chỉ khi cuộn/chuyển cảnh và khôi phục chính xác phân cảnh đó khi tải lại trang (F5 / Reload) hoặc mở từ đường link chia sẻ.

---

## 🚀 Khởi chạy nhanh (Quick Start)

### Yêu cầu hệ thống
- **Node.js**: `>= 20.x` (khuyên dùng bản LTS)
- **npm**: `>= 10.x`
- *(Tùy chọn)* **Rust & Cargo** (`wasm32-unknown-unknown`) chỉ cần thiết nếu bạn muốn sửa công thức vật lý trong `rust-core/` và biên dịch lại file `.wasm` (file `public/wasm/portfolio_compute_core.wasm` đã được biên dịch sẵn).

### Cài đặt & chạy Local

```bash
# 1. Di chuyển vào thư mục dự án
cd dev-portfolio-v2

# 2. Cài đặt dependencies
npm install

# 3. Chạy môi trường phát triển (mặc định http://localhost:5173)
npm run dev

# 4. Build bản Production (xuất ra thư mục dist/)
npm run build

# 5. Xem thử bản Production tại máy local
npm run preview
```

---

## 🤖 Hướng dẫn dùng ChatGPT / Claude để Tự động Cá nhân hóa từ CV & Deploy Vercel

### Bước 0 (Dành cho cả người dùng Non-Tech): Kết nối Plugin Vercel
Trước khi gửi CV cho AI, bạn chỉ cần thực hiện 1 thao tác:
1. Mở **ChatGPT** hoặc **Claude** (hoặc Cursor / Antigravity).
2. Vào mục **Plugins** (hoặc **Connectors / Integrations**).
3. Gõ tìm kiếm **`Vercel`** ➡️ Bấm **Kết nối (Connect / Sign in with Vercel)**.

Sau đó, bạn chỉ cần **tải lên (upload) file CV của bạn** kèm theo các file hướng dẫn dưới đây cho **ChatGPT hoặc Claude**:

| File tài liệu | Mục đích sử dụng |
| :--- | :--- |
| 📄 **[`docs-ai-agent-prompt.md`](./docs-ai-agent-prompt.md)** | **Prompt mẫu Copy-Paste cho ChatGPT / Claude**: Hướng dẫn AI yêu cầu bạn tải CV lên, hỏi bổ sung ảnh chân dung buồng lái (`public/images/user.png`), tạo/thay Logo Favicon SVG, cập nhật song ngữ `vi.json` & `en.json`, và **mặc định tự động deploy lên Vercel** (cho cả người dùng Non-Tech). |
| 📄 **[`docs-customization-schema.md`](./docs-customization-schema.md)** | **Đặc tả cấu trúc dữ liệu JSON, Ảnh Chân dung & Logo**: Giải thích chi tiết từng khối dữ liệu trong `src/locales/vi.json` & `src/locales/en.json`, quy tắc viết chữ `scenes.manifesto` 3D Lens Zoom-Out, bộ lọc dự án `scenes.works`, thẻ sự nghiệp, tủ giải thưởng và cách thêm ngôn ngữ thứ 3. |
| 📄 **[`docs-vercel-deploy.md`](./docs-vercel-deploy.md)** | **Hướng dẫn Build & Deploy lên Vercel**: Quy trình deploy tự động qua Vercel Plugin / MCP Server, Vercel CLI (`npx vercel deploy --prod`), GitHub CI/CD và lệnh biên dịch lại `rust-core`. |

---

## 📁 Cấu trúc thư mục chính

```text
dev-portfolio-v2/
├── public/
│   ├── images/
│   │   └── user.png                 # Ảnh chân dung hiển thị trong buồng lái Starship PCB (Scene 00)
│   ├── wasm/
│   │   └── portfolio_compute_core.wasm # Nhân vật lý Rust + WebAssembly đã biên dịch sẵn (~57 KB)
│   └── favicon.svg                  # Logo Monogram SVG (Favicon — có thể upload mới hoặc nhờ AI tự gen)
├── rust-core/                       # Mã nguồn Rust cho hạt 3D, Sao Neutron, Ribbon & Manifesto 3D Lens
│   ├── Cargo.toml
│   └── src/
│       ├── lib.rs                   # Cổng FFI xuất con trỏ bộ đệm zero-copy sang JS/WebGL
│       ├── manifesto.rs             # Vật lý 3D Lens Zoom-Out & sóng xung kích cho Scene 01
│       ├── math.rs                  # Toán học 3D, ma trận xoay & nhiễu thủ tục
│       ├── neutron.rs               # Hạt Sao Neutron Pulsar & đĩa bồi tụ năng lượng
│       ├── realtime.rs              # Bộ mô phỏng hạt GPU thời gian thực
│       └── shapes.rs                # 5 hình thái 3D (Rocket, Satellite, Neural, Globe, Astronaut)
├── src/
│   ├── common/
│   │   ├── components/              # SiteHeader, StageTimelineHud, ProjectDetailDrawer, RichText...
│   │   └── motion/                  # Điều phối chuyển cảnh 7 Scene (useStageDirector) & hiệu ứng chữ
│   ├── context/
│   │   └── LanguageContext.jsx      # Quản lý song ngữ VI / EN & đồng bộ thẻ Meta SEO
│   ├── locales/
│   │   ├── vi.json                  # Dữ liệu nội dung Tiếng Việt (Chỉnh sửa tại đây)
│   │   └── en.json                  # Dữ liệu nội dung Tiếng Anh (Chỉnh sửa tại đây)
│   ├── sections/                    # 7 Phân cảnh sân khấu + ManifestoWebglStage + CurvedProjectRibbon
│   ├── styles/                      # Hệ thống CSS Variables, HUD, Responsive & hiệu ứng 3D Card
│   ├── wasm/
│   │   └── rustComputeEngine.js     # Cầu nối nạp WebAssembly & cấp phát Float32Array zero-copy
│   ├── webgl/                       # Three.js ParticleStage, NeutronStarCore & Shader GLSL
│   ├── App.jsx
│   └── main.jsx
├── index.html                       # Meta SEO mặc định, Favicon & Google Fonts (Oswald, Montserrat, JetBrains Mono)
├── vercel.json                      # Cấu hình chuẩn hóa cho Vercel (WASM MIME headers, Cache, SPA)
├── LICENSE                          # Giấy phép Sử dụng Cá nhân & Phi thương mại (CC-BY-NC-4.0)
├── vite.config.js
└── package.json
```

---

## 🏷️ Logo dùng chung với Portfolio V4

Mọi logo thương hiệu trong template mang class `portfolio-logo`, là icon ảnh `<img>`/`<svg>` (không gắn vào chữ tên/wordmark). Template không cần viết thêm code: khi chạy trong Portfolio V4, host tự chèn `/template-runtime/portfolio-logo.js` vào trang và điều khiển mọi `.portfolio-logo`. Khi có video giới thiệu, bấm logo luôn mở video trong modal của host; với khách chưa xem, sau khi trang tải xong logo còn lắc lư kèm bong bóng "click me !!!" phía trên. Icon nên là ảnh raster (mặc định `logo-cf.webp`), vì Safari/iOS làm nhoè filter của SVG ở cỡ icon. Màn loading (preloader) của template mang class `portfolio-preloader`; host chờ nó ẩn hẳn rồi mới hiện bong bóng. Khi chạy standalone (Vercel), class này không có tác dụng. Khi thêm hoặc đổi logo, giữ nguyên class này.

## ⚠️ Giấy phép sử dụng ([`LICENSE`](./LICENSE) — `CC-BY-NC-4.0`)

Dự án sử dụng giấy phép chuẩn GitHub / SPDX **[Creative Commons Attribution-NonCommercial 4.0 International (`CC-BY-NC-4.0`)](./LICENSE)** — **Chỉ cho phép sử dụng Cá nhân & Phi thương mại**:

- ✅ **ĐƯỢC PHÉP (Permitted — Personal & Non-Commercial)**:
  - Cá nhân tải về, tùy biến thông tin từ CV, ảnh chân dung, dự án, giải thưởng và logo cá nhân để làm **Portfolio cá nhân, CV/Resume trực tuyến, giới thiệu bản thân khi ứng tuyển** hoặc phục vụ mục đích học tập, nghiên cứu.
- ❌ **KHÔNG ĐƯỢC PHÉP (Forbidden — Commercial Use)**:
  - **Nghiêm cấm sử dụng cho mục đích thương mại (`NonCommercial`)** dưới mọi hình thức.
  - Không được bán lại mã nguồn/template, đóng gói vào các sản phẩm/dịch vụ thiết kế web có thu phí, hoặc phân phối lại làm sản phẩm thương mại cho tổ chức/agency khi chưa có sự đồng ý bằng văn bản của tác giả.
  - Phải giữ nguyên tệp [`LICENSE`](./LICENSE) và thông tin ghi nhận tác giả (`Attribution`) trong mọi bản sao của dự án.
