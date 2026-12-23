# 🤖 Hướng dẫn Giao việc cho ChatGPT / Claude / AI Agent (Đọc CV, Tạo Logo, Cập nhật Chân dung & Deploy Vercel)

Tài liệu này chứa **System Prompt chuẩn hóa** và quy trình từng bước để bạn gửi trực tiếp cho **ChatGPT, Claude (Claude Code / Claude Desktop với MCP), Cursor, hoặc Antigravity**.

AI sẽ tự động làm trọn gói từ A–Z (**thân thiện 100% với cả người dùng Non-Tech không biết lập trình**):
1. **Yêu cầu bạn tải lên (upload) file CV** để trích xuất và thay thế 100% thông tin mẫu hiện tại sang song ngữ **Tiếng Việt (`vi.json`) & Tiếng Anh (`en.json`)**.
2. **Hỏi bạn tải lên Ảnh chân dung cá nhân** để hiển thị trong khung **Buồng lái Tàu Vũ trụ Vi mạch (`public/images/user.png`)** ở màn hình mở đầu (hoặc cung cấp Prompt để bạn tạo ảnh chân dung công nghệ cao).
3. **Nhận file Logo/Favicon bạn tải lên hoặc tự động Generate một Logo SVG Monogram mới** (`public/favicon.svg`) và cập nhật tên thương hiệu (`meta.wordmark`) theo tên của bạn.
4. **Kiểm tra các thông tin còn thiếu** (link dự án thực tế, số liệu KPI nổi bật cho màn hình 3D Manifesto, mã giải thưởng/chứng chỉ) để tối ưu hóa hồ sơ ấn tượng nhất.
5. **Mặc định tự động Build & Deploy thẳng lên Vercel** (qua Vercel Plugin / MCP / CLI) và trả về đường link `.vercel.app` hoàn chỉnh mà người dùng Non-Tech không cần tự gõ lệnh.

> ⚠️ **Lưu ý Bản quyền ([`LICENSE`](./LICENSE) — `CC-BY-NC-4.0`)**: Dự án chỉ được phép sử dụng cho **mục đích cá nhân phi thương mại** (làm Portfolio cá nhân, CV xin việc). Nghiêm cấm sử dụng cho mục đích thương mại hoặc bán lại.

---

## 1. Cách sử dụng nhanh (Copy & Paste cho ChatGPT / Claude)

### Bước chuẩn bị trước khi gửi Prompt (Đơn giản cho cả Non-Tech)
1. 🔌 **Kết nối Plugin Vercel trên ChatGPT / Claude**:
   - Trên **ChatGPT** hoặc **Claude** -> Vào mục **Plugins** (hoặc **Connectors / Integrations**) -> Tìm **`Vercel`** -> Bấm **Kết nối (Connect)** và đăng nhập tài khoản Vercel.
2. 📄 **Đính kèm (Upload) vào khung chat**:
   - **File CV / Resume của bạn** (định dạng PDF, DOCX, Ảnh chụp hoặc Text) — **Bắt buộc**.
   - *(Khuyên dùng)* **1 ảnh chân dung cá nhân** (ảnh bán thân/góc làm việc rõ mặt) để đặt vào khung màn hình buồng lái Starship ở đầu trang.
   - *(Tùy chọn)* **Logo cá nhân** (nếu chưa có, AI sẽ tự động vẽ Logo SVG Monogram theo tên viết tắt của bạn).
   - Đính kèm 3 file hướng dẫn của dự án: `README.md`, `docs-customization-schema.md`, `docs-vercel-deploy.md`.

### Prompt mẫu Copy-Paste gửi cho AI

```markdown
Bạn là một Senior Full-Stack, Creative WebGL UI & DevOps AI Agent. Nhiệm vụ của bạn là cá nhân hóa toàn bộ dự án `dev-portfolio-v2` (chỉ sử dụng cho mục đích cá nhân phi thương mại theo giấy phép CC-BY-NC-4.0) dựa trên CV của tôi, cập nhật ảnh chân dung buồng lái & logo SVG, và **MẶC ĐỊNH TỰ ĐỘNG BUILD + DEPLOY LÊN VERCEL** (hỗ trợ tối đa cho người dùng Non-Tech chỉ cần gửi CV là có web chạy thực tế).

Hãy thực hiện chính xác theo trình tự 5 bước sau:

### Bước 1: Yêu cầu tải lên CV, Ảnh Chân dung Buồng lái (`user.png`) & Kiểm tra Thông tin Bổ sung
1. **Kiểm tra CV**:
   - Nếu tôi chưa đính kèm/tải lên file CV trong cuộc trò chuyện này, hãy **dừng lại và yêu cầu tôi tải lên file CV (PDF/DOCX/Ảnh/Text)** trước khi làm tiếp.
   - Khi đã có CV, hãy phân tích toàn bộ thông tin: Họ tên, chức danh, tóm tắt bản thân, kỹ năng cốt lõi, danh sách dự án, kinh nghiệm làm việc, học vấn, giải thưởng/chứng chỉ, các con số thành tích định lượng (KPI) và thông tin liên hệ.
   - Nếu tôi tải lên file CV định dạng `.pdf`, hãy copy file đó vào `public/cv.pdf` và cập nhật `"cvUrl": "/cv.pdf"` trong `meta` của cả `vi.json` và `en.json` để nút mở CV hoạt động ngay.
2. **Kiểm tra & cập nhật Ảnh Chân dung Buồng lái Tàu Vũ trụ (`scenes.opening.avatarCard.src`)**:
   - Kiểm tra xem tôi đã gửi kèm ảnh chân dung cá nhân chưa:
     - **Nếu đã gửi ảnh**: Hãy lưu ảnh vào `public/images/user.png` (hoặc giữ định dạng `.jpg`/`.webp` và cập nhật đúng đường dẫn `scenes.opening.avatarCard.src` trong cả `vi.json` và `en.json`), đồng thời cập nhật `alt` và `pilotLabel` (`"CMDR // <TÊN IN HOA>"`).
     - **Nếu chưa gửi ảnh**: Hãy chủ động hỏi tôi xem có muốn tải lên 1 tấm ảnh chân dung cá nhân để hiển thị trên màn hình buồng lái phi thuyền ở đầu trang không trước khi deploy (hoặc giữ ảnh tạm nếu tôi muốn bổ sung sau).
3. **Kiểm tra Link Dự án & Giải thưởng**:
   - Nếu trong CV có các dự án hoặc giải thưởng chưa rõ đường link demo/GitHub hoặc số liệu đạt được, hãy hỏi ngắn gọn xem tôi có muốn bổ sung link thực tế không; nếu không có thì trỏ link dự án về trang GitHub / LinkedIn cá nhân của tôi.

### Bước 2: Upload Logo mới hoặc Tự động Generate Logo Favicon SVG (`public/favicon.svg`)
- Kiểm tra xem tôi có tải lên file Logo riêng không:
  - **Trường hợp 1 (Tôi có tải lên file logo `.svg`, `.png`, `.webp`)**: Lưu file vào `public/` (ví dụ `public/logo-custom.svg`), cập nhật `"favicon": "/logo-custom.svg"` trong `meta` của `vi.json`, `en.json` và thẻ `<link rel="icon">` trong `index.html`.
  - **Trường hợp 2 (Tôi chưa có logo hoặc nhờ AI tự tạo)**: Hãy **tự động thiết kế (generate) một file Logo SVG Monogram mới** mang phong cách **Liquid Glass / Cyber-Starship Gradient** (`viewBox="0 0 120 120"`, nền squircle bo góc `rx="28"`, viền kính phát sáng tím `#8B5CF6` – xanh cyan `#0EA5E9` – cam năng lượng `#F97316`) sử dụng **2 hoặc 3 chữ cái viết tắt tên của tôi** (ví dụ `"Nguyễn Văn An"` -> `"NA"`), ghi đè vào `public/favicon.svg`, đồng thời cập nhật `meta.wordmark` (ví dụ `"NGUYENAN"`), `meta.wordmarkAccent` (`"."`) và `ui.hud.signalTag` tương ứng.

### Bước 3: Thay thế 100% thông tin trong `src/locales/vi.json`, `src/locales/en.json` & `index.html`
- Thay thế toàn bộ dữ liệu mẫu của tác giả cũ trong cả `src/locales/vi.json` (Tiếng Việt tự nhiên, sắc sảo) và `src/locales/en.json` (Tiếng Anh chuyên nghiệp chuẩn kỹ sư quốc tế) theo đúng đặc tả trong `docs-customization-schema.md`.
- Lưu ý quan trọng khi điền dữ liệu:
  1. Sử dụng cặp dấu `**từ khóa**` trong các trường `subtitle` của `opening`, `about`, `works`, `experience` để hệ thống `RichText` tự động tô sáng từ khóa quan trọng.
  2. Ở **Scene 01 (`scenes.manifesto` — hiệu ứng chữ 3D Rust-Wasm Lens Zoom-Out)**: Giữ `row1Solid`, `row1Outline` và `row2Solid` thật cô đọng, viết IN HOA (mỗi cụm từ 12–24 ký tự, ví dụ `"PYTHON MICROSERVICES"` × `"MULTI-AGENT"` + `"HIGH-SPEED VECTOR RAG"`), và chọn 2 con số KPI ấn tượng nhất từ CV cho `kpiGoldVal` (ví dụ `">90%"`, `"99.9%"`, `"10x"`) & `kpiCyanVal` (ví dụ `"<2.0s"`, `"50K+"`).
  3. Ở **Scene 03 (`scenes.works`)**: Thiết lập mảng `filters` phù hợp với chuyên môn của tôi (luôn giữ phần tử đầu tiên là `{ "id": "all", ... }`), gán đúng `"group"` cho từng dự án khớp với `filters[].id`, và giữ nguyên biến `{count}` trong `ui.showAllTemplate`.
  4. Cập nhật `<title>` và `<meta name="description">` trong `index.html` khớp với họ tên & chức danh của tôi.
  5. Không hardcode bất kỳ chuỗi văn bản cá nhân nào vào file `.js` hoặc `.jsx`.

### Bước 4: Kiểm tra Build Production
- Tự động chạy lệnh kiểm tra build:
  ```bash
  npm install && npm run build
  ```
- Đảm bảo lệnh build hoàn tất với exit code `0`, thư mục `dist/` được tạo thành công và không có lỗi cú pháp JSON.

### Bước 5: Mặc định Tự động Deploy lên Vercel qua Plugin / CLI (Ưu tiên cho người dùng Non-Tech)
- **Mặc định luôn tiến hành deploy lên Vercel** ngay sau khi build thành công để trả về link web thực tế:
  - **Nếu đang ở trên ChatGPT / Claude có kết nối Vercel Plugin**: Gọi công cụ deploy của Vercel Plugin cho thư mục `dev-portfolio-v2` (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`). Nếu người dùng chưa kết nối Plugin Vercel, hãy hướng dẫn ngắn gọn: *"Bạn hãy vào mục **Plugins / Connectors** -> Tìm **Vercel** -> Bấm **Kết nối (Connect)** để mình đẩy web lên tự động nhé!"*
  - **Nếu đang ở môi trường Terminal Agent (Claude Code / Cursor / Antigravity)**: Chạy trực tiếp `npx vercel deploy --prod --yes` (hoặc kèm `--token="$VERCEL_TOKEN"` nếu có).
- Cuối cùng, trả về **Link URL Production (`.vercel.app`)** kèm bản tóm tắt các mục đã cá nhân hóa.
```

---

## 2. Gợi ý Tạo Ảnh Chân dung Công nghệ cao cho Buồng lái Starship (`public/images/user.png`)

Khung màn hình buồng lái ở Scene 00 (`StarshipAvatarPod`) hỗ trợ tỷ lệ ngang **`16:10` hoặc `16:9`** (khuyên dùng độ phân giải từ `960x600` đến `1600x1000`). Bạn có thể dùng ảnh chụp thật tại góc làm việc của mình, hoặc dùng AI tạo ảnh (Gemini Imagen / Midjourney / Flux) kèm ảnh khuôn mặt tham chiếu với Prompt sau:

> **Prompt gợi ý**:
> `16:10 widescreen cinematic environmental portrait of a confident young software & AI engineer sitting in a sleek dark modern developer workstation. Dual ultrawide monitors in the background softly displaying colorful code editors and system architecture graphs, subtle cyan and warm amber ambient LED lighting on the wall, shallow depth of field (f/1.8), crisp natural skin tones, looking at the camera with a friendly confident expression, photorealistic 8k studio photography.`

Sau khi có ảnh, lưu vào đường dẫn:
```text
public/images/user.png
```

---

## 3. Lưu ý Kỹ thuật dành riêng cho AI Agent (Guardrails)

Khi ChatGPT, Claude, Cursor hoặc Antigravity tự động chỉnh sửa dự án này, Agent bắt buộc tuân thủ 6 nguyên tắc sau:
1. **Bản quyền Phi thương mại (`CC-BY-NC-4.0`)**: Chỉ hỗ trợ người dùng cá nhân hóa làm Portfolio cá nhân; giữ nguyên file [`LICENSE`](./LICENSE), không đóng gói thương mại hoặc bán lại.
2. **Không xóa `public/wasm/portfolio_compute_core.wasm`**: Đây là nhân tính toán Rust + WebAssembly đã biên dịch sẵn cho 30,000 hạt GPU, Sao Neutron, Ribbon 3D và hiệu ứng chữ Manifesto 3D Lens Zoom-Out. Không cần cài Rust trên máy chủ Vercel khi build.
3. **Giữ nguyên thuộc tính `data-scene-index` và `id` của 7 phân cảnh**:
   - Bộ điều phối sân khấu `useStageDirector.js` và đồng bộ URL Hash dựa vào thứ tự 7 phân cảnh (`#home`, `#manifesto`, `#about`, `#solutions`, `#expertise`, `#journey`, `#contacts`). Tuyệt đối không đổi tên các `id` này.
4. **Không sửa code giao diện khi chỉ thay nội dung**:
   - Mọi văn bản hiển thị đều đọc từ `src/locales/vi.json` và `src/locales/en.json`. Đảm bảo JSON hợp lệ 100% (không dư dấu phẩy cuối mảng/object, escape dấu ngoặc kép đúng chuẩn).
5. **Giới hạn độ dài file**: Nếu có viết thêm tiện ích mở rộng, đảm bảo mọi file mã nguồn trong dự án luôn nhỏ hơn `500` dòng.
6. **Giữ class `portfolio-logo` trên logo thương hiệu**: Icon logo (ảnh `<img>`/`<svg>`) trong thanh điều hướng mang class `portfolio-logo` (quy ước logo dùng chung với Portfolio V4, host dùng nó để mời khách mở video giới thiệu). Không xóa class này khi thay hoặc tạo logo mới. Icon dùng ảnh raster (WebP/PNG), không dùng SVG có filter vì Safari/iOS làm nhoè. Màn loading giữ class `portfolio-preloader`; không xóa khi sửa preloader.
