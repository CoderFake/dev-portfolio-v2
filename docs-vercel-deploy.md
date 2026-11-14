# 🚀 Hướng dẫn Build & Deploy lên Vercel qua Plugin, CLI hoặc GitHub (`docs-vercel-deploy.md`)

Dự án đã được cấu hình sẵn file [`vercel.json`](./vercel.json) ở thư mục gốc (`dev-portfolio-v2/vercel.json`) để xử lý trọn vẹn:
- Header chuẩn `Content-Type: application/wasm` + `Cache-Control: immutable` cho nhân tính toán vật lý **Rust + WebAssembly** (`public/wasm/portfolio_compute_core.wasm`), đảm bảo trình duyệt biên dịch streaming (`WebAssembly.instantiateStreaming`) ở tốc độ tối đa.
- Bộ nhớ đệm `Cache-Control: public, max-age=31536000, immutable` cho các gói tài nguyên JS/CSS (`assets/`) và hình ảnh (`images/`).
- Điều hướng SPA (`rewrites` thông minh về `/index.html` mà không chặn file `.wasm`, ảnh, `favicon.svg` hay `cv.pdf`).

> 💡 **Mặc định dành cho người dùng Non-Tech (Không rành kỹ thuật)**:
> Khi người dùng tải CV lên cho **ChatGPT, Claude, Cursor hoặc Antigravity**, AI Agent **mặc định sẽ tự động chạy Build & Deploy lên Vercel** (theo Cách 1 hoặc Cách 2 bên dưới) mà không bắt người dùng phải tự mở Terminal hay cài đặt phức tạp. Người dùng chỉ cần nhận đường link `.vercel.app` sau khi AI hoàn tất.

Dưới đây là 3 cách để **AI Agent (ChatGPT, Claude, Cursor, Antigravity)** hoặc lập trình viên triển khai trang web lên **Vercel**.

---

## Cách 1 (Mặc định & Khuyên dùng cho Non-Tech): Kết nối Plugin Vercel trên ChatGPT / Claude

Không cần biết lập trình hay gõ lệnh Terminal, bạn chỉ cần kết nối Plugin Vercel trực tiếp trên **ChatGPT** hoặc **Claude**:

### 1. Cách bật Plugin Vercel (3 thao tác)
1. Mở **ChatGPT** hoặc **Claude**.
2. Vào mục **Plugins** (hoặc **Connectors / Integrations**).
3. Tìm kiếm từ khóa **`Vercel`** ➡️ Bấm **Kết nối (Connect)** và đăng nhập tài khoản Vercel của bạn.

### 2. Thông số cấu hình chuẩn khi AI gọi Plugin Vercel
Khi AI gọi công cụ của Vercel Plugin (ví dụ `vercel_deploy`, `create_deployment`, hoặc `link_project`), AI truyền chính xác các tham số sau:

```json
{
  "projectName": "dev-portfolio-v2",
  "framework": "vite",
  "rootDirectory": "dev-portfolio-v2",
  "installCommand": "npm install",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "nodeVersion": "20.x"
}
```
*(Lưu ý: Nếu repository Git của bạn đặt nội dung của `dev-portfolio-v2` ngay tại thư mục gốc của repo thì đặt `"rootDirectory": "."` hoặc để trống).*

### 3. Câu lệnh ngắn để ra lệnh cho AI có gắn Plugin
> *"Hãy đọc `docs-vercel-deploy.md`, chạy `npm run build` để kiểm tra không có lỗi, sau đó dùng plugin Vercel để deploy thư mục `dev-portfolio-v2` lên môi trường Production và gửi lại đường link `.vercel.app` cho tôi."*

---

## Cách 2: Deploy bằng 1 câu lệnh qua Vercel CLI (Dành cho Claude Code / Terminal Agent)

Nếu AI Agent có quyền thực thi câu lệnh Terminal (như **Claude Code, Cursor Agent, Antigravity**), Agent chỉ cần chạy các lệnh sau:

### Trường hợp 1: Máy đã đăng nhập Vercel (`vercel login`)
```bash
cd dev-portfolio-v2
npm install
npm run build
npx vercel deploy --prod --yes
```

### Trường hợp 2: Chạy tự động hoàn toàn qua `VERCEL_TOKEN` (Không cần mở trình duyệt)
1. Tạo mã Token cá nhân tại: [https://vercel.com/account/tokens](https://vercel.com/account/tokens)
2. Cung cấp `VERCEL_TOKEN` cho AI Agent và chạy:
```bash
cd dev-portfolio-v2
npm install
npm run build
npx vercel deploy --prod --yes --token="$VERCEL_TOKEN"
```

---

## Cách 3: Kết nối GitHub / GitLab tự động Deploy trên Dashboard Vercel

1. Đẩy mã nguồn dự án lên GitHub / GitLab.
2. Truy cập [https://vercel.com/new](https://vercel.com/new) và chọn Repository của bạn.
3. Thiết lập các thông số:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Chọn `dev-portfolio-v2` *(nếu repo chứa nhiều thư mục con)* hoặc `./` *(nếu đẩy riêng thư mục này)*.
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Bấm **Deploy**. Mọi lần `git push` tiếp theo lên nhánh chính sẽ tự động build và cập nhật trang web.

---

## 🛠️ Tùy chọn Nâng cao (Biên dịch lại Nhân vật lý Rust + WebAssembly)

File nhị phân `public/wasm/portfolio_compute_core.wasm` đã được biên dịch sẵn ở chế độ tối ưu hóa kích thước & tốc độ (`--release`), vì vậy **máy chủ Vercel KHÔNG cần cài đặt Rust khi deploy**.

Tuy nhiên, nếu bạn chỉnh sửa mã nguồn vật lý trong thư mục `rust-core/src/` (`lib.rs`, `manifesto.rs`, `shapes.rs`, `neutron.rs`, `realtime.rs`), hãy biên dịch lại tại máy local trước khi đẩy code:

```bash
# 1. Cài đặt target WebAssembly cho trình biên dịch Rust (chỉ cần chạy 1 lần)
rustup target add wasm32-unknown-unknown

# 2. Biên dịch rust-core ở chế độ Release và tự động cập nhật vào public/wasm/
npm run build:wasm
```
Lệnh `npm run build:wasm` sẽ tạo file mới tại `public/wasm/portfolio_compute_core.wasm` sẵn sàng cho `npm run dev` và `npm run build`.
