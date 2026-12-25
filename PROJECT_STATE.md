# 🧠 PROJECT STATE & LIVE BRAIN: SECURE VAULT

> **LƯU Ý DÀNH CHO AI AGENT**:
> - File này là **BỘ NÃO VÀ TRẠNG THÁI SỐNG** của toàn bộ dự án.
> - Bạn **BẮT BUỘC** phải đọc file này ở đầu mỗi phiên làm việc để không bao giờ bị quên ngữ cảnh.
> - Sau khi sửa/viết code xong, bạn **BẮT BUỘC** phải cập nhật lại mục Checklist và Session Changelog bên dưới.

---

## 📌 1. THÔNG TIN DỰ ÁN & MÔI TRƯỜNG PHÁT TRIỂN
- **Tên dự án**: Secure Vault (Zero-Knowledge Password Manager)
- **Thư mục gốc**: `D:\Personal\secure-vault`
- **Mô hình**: Monorepo (`/backend` + `/mobile`)
- **Môi trường máy phát triển**:
  - Hệ điều hành: Windows 10/11
  - RAM máy tính: **8GB RAM** (Yêu cầu tiết kiệm tài nguyên nghiêm ngặt)
  - Thiết bị sử dụng: **iPhone 12 Pro Max** (iOS)
- **Công nghệ sử dụng**:
  - Frontend: **React Native 0.89.1 CLI thuần** (tách hoàn toàn khỏi Expo Go), tích hợp GitHub Actions (`macos-15`) tự build file `.ipa` cài thẳng lên iPhone 12 Pro Max qua Sideloadly / AltStore (ngoài ra Backend vẫn phục vụ bản PWA dự phòng).
  - Backend: Spring Boot 3 (Java 21/25) REST API tích hợp Universal Clipboard Sync (iPhone -> Windows).
  - Database: MySQL
  - Bảo mật: Zero-Knowledge Client-side Encryption (AES-256-GCM + PBKDF2/HKDF + CSPRNG phần cứng `react-native-get-random-values`), Native iOS Face ID & Keychain (`react-native-keychain` với `BIOMETRY_CURRENT_SET`), 4-digit PIN fallback, 30s auto-hide, 45s clipboard auto-wipe (`@react-native-clipboard/clipboard`).

---

## 📊 2. BẢNG THEO DÕI TIẾN ĐỘ CHI TIẾT (LIVE ROADMAP)

### Giai đoạn 0: Khởi tạo Khung Quy Tắc & Tài Liệu Dự Án
- [x] Thiết lập `AGENTS.md` (Bộ quy tắc ứng xử và bảo mật nghiêm ngặt cho AI).
- [x] Thiết lập `PROJECT_STATE.md` (Bộ não theo dõi tiến độ và nhật ký làm việc).
- [x] Thiết lập `README.md` (Hướng dẫn tổng quan dự án và thiết lập môi trường).
- [x] Tạo Skill đặc thù `.agents/skills/vault-workflow/SKILL.md`.

### Giai đoạn 1: Backend Spring Boot 3 & MySQL Database (Tối ưu RAM)
- [x] Thiết lập thư mục `/backend` với Spring Boot 3 (Java 21) và Maven/Gradle (kèm Maven Wrapper).
- [x] Cấu hình cờ JVM tiết kiệm RAM (`-Xms128m -Xmx256m`) & Hikari pool size 5.
- [x] Khởi tạo Database Schema MySQL (`users`, `vault_items`, `categories`, `user_devices`).
- [x] Xây dựng Spring Security + JWT Authentication (xác thực `Auth Hash`).
- [x] Xây dựng REST API lưu trữ và truy xuất Vault mã hóa (Zero-Knowledge DTOs).
- [x] Xây dựng Spring Task Scheduler định kỳ quét mật khẩu quá 180 ngày (6 tháng).
- [x] Xây dựng endpoint `/api/health` kiểm tra dung lượng RAM sử dụng của JVM.

### Giai đoạn 2: Frontend React Native (Expo) & Bảo Mật Client
- [x] Khởi tạo thư mục `/mobile` bằng Expo SDK 58.
- [x] Thiết lập mô-đun mã hóa đầu-cuối: AES-256-GCM (`cipher.ts`) + PBKDF2/Argon2 (`kdf.ts`).
- [x] Tích hợp mở khóa sinh trắc học Face ID (`expo-local-authentication`) + mã PIN 4 số (`LockScreen.tsx`).
- [x] Lưu trữ Master Encryption Key trong **iOS Secure Enclave** qua `expo-secure-store`.
- [x] Cài đặt kho dữ liệu Offline cục bộ (`localVault.ts` với AsyncStorage) để xem mật khẩu khi mất mạng.

### Giai đoạn 3: Tính Năng Thông Minh Vượt Trội
- [x] Thuật toán sinh mật khẩu CSPRNG (`generator.ts`) - Khử modulo bias, lọc ký tự nhầm lẫn `0/O`, `1/l`.
- [x] Preset tạo mật khẩu tương thích hệ thống ngân hàng (giới hạn độ dài, ký tự đặc biệt an toàn).
- [x] Tích hợp kiểm tra rò rỉ Dark Web qua **HaveIBeenPwned API (chuẩn k-Anonymity)** (`hibp.ts`).
- [x] Hệ thống nhắc nhở đổi mật khẩu sau 6 tháng (Thẻ cảnh báo quá 180 ngày màu đỏ/cam + nút "Đổi ngay").
- [x] Nút 1-chạm Copy có tự động xóa bộ nhớ tạm (Clipboard) sau 45 giây (`clipboardUtils.ts`).
- [x] Giao diện trực quan `App.tsx` hỗ trợ tìm kiếm tức thì, lọc danh mục, mở nhanh liên kết URL dịch vụ.

### Giai đoạn 4: Hoàn Thiện Giao Diện & Đồng Bộ Hai Chiều
- [x] Giao diện Dark Mode tối ưu cho màn hình OLED iPhone 12 Pro Max.
- [x] Đóng gói và kiểm tra Metro Bundler thành công 100% cho iOS (bundle size 1.1MB).
- [x] Chạy thử nghiệm kết nối thực tế và kiểm tra endpoint `/api/health` (RAM thực tế chỉ tốn 37MB / 256MB).

---

## 📝 3. NHẬT KÝ PHIÊN LÀM VIỆC (SESSION CHANGELOG)

### [2026-12-25] - Dọn dẹp toàn bộ file thừa, bổ sung Jest tests & đẩy lên GitHub mới (`mid2Tech/secure-vault`)
- **Người thực hiện**: Antigravity & User.
- **Nội dung công việc**:
  - **Dọn sạch file không liên quan / trùng lặp**: Xóa `.playwright-mcp/`, `cloudflared.exe` (55MB), `tunnel.log`, `start-pwa.ps1`, `backend/Dockerfile`, `mobile/assets/` (icon mặc định Expo cũ), `mobile/README.md`.
  - **Khắc phục lỗi gitlink `mobile`**: Gỡ bỏ submodule rỗng cũ của `mobile` bằng `git rm --cached mobile` để toàn bộ mã nguồn React Native CLI thuần (`ios/`, `android/`, `src/`, `package.json`, `package-lock.json`) được theo dõi đầy đủ trên GitHub.
  - **Thiết lập & chạy bộ test tự động trên laptop**:
    - Tạo `mobile/jest.setup.js` (WebCrypto + mock native modules) và `mobile/__tests__/crypto.test.ts`, cập nhật `mobile/__tests__/App.test.tsx` & `mobile/jest.config.js`.
    - Kết quả Jest: **2/2 suites, 5/5 tests PASS** (3.7s).
    - Xác minh Backend Spring Boot (`http://localhost:8080/api/health` UP, RAM 52MB/256MB) và giao diện Web test trên laptop (`http://localhost:8080` HTTP 200).
  - **Kết nối remote mới & đẩy code**: Trỏ `origin` sang `https://github.com/mid2Tech/secure-vault.git` và push nhánh `main`.
- **Files tác động**:
  - Xóa: `.playwright-mcp/`, `cloudflared.exe`, `tunnel.log`, `start-pwa.ps1`, `backend/Dockerfile`, `mobile/assets/`, `mobile/README.md`
  - Tạo/sửa: `mobile/jest.setup.js`, `mobile/jest.config.js`, `mobile/__tests__/crypto.test.ts`, `mobile/__tests__/App.test.tsx`, `PROJECT_STATE.md`
- **Kế hoạch bước tiếp theo**: Người dùng mở `http://localhost:8080` trên trình duyệt laptop để test trực tiếp, đồng thời theo dõi tab Actions trên `https://github.com/mid2Tech/secure-vault` để tải file `SecureVault-iOS-Unsigned.ipa`.

### [2026-12-25] - Chuyển đổi hoàn toàn sang React Native 0.89.1 CLI thuần (bỏ Expo Go) & GitHub Actions build iOS .ipa
- **Người thực hiện**: Antigravity & User.
- **Nội dung công việc**:
  - **Loại bỏ hoàn toàn Expo & Expo Go**: Khởi tạo lại thư mục `/mobile` bằng `@react-native-community/cli` (React Native `0.89.1`, React `19.3.0`) với đầy đủ dự án native `ios/` và `android/`, cấu hình Bundle ID `com.securevault.mobile`, `CFBundleDisplayName = Secure Vault`, `NSFaceIDUsageDescription` và `NSAllowsLocalNetworking = true` trong `ios/SecureVault/Info.plist`.
  - **Chuyển đổi các module native thuần**:
    - `secureEnclave.ts`: Thay `expo-secure-store` + `expo-local-authentication` bằng `react-native-keychain` v10 (`ACCESS_CONTROL.BIOMETRY_CURRENT_SET` + `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, `cloudSync: false`) cho Face ID native không fallback sang mật khẩu máy Apple, tách riêng Keychain service cho mã PIN 4 số dự phòng.
    - `clipboardUtils.ts`: Thay `expo-clipboard` bằng `@react-native-clipboard/clipboard`, giữ cơ chế tự xóa sau 45 giây.
    - `index.js` + `crypto/*`: Nạp `react-native-get-random-values` ngay dòng đầu `index.js`; loại bỏ triệt để mọi fallback `Math.random()` trong `kdf.ts`, `cipher.ts`, `generator.ts`; viết Base64 thuần JS trong `cipher.ts` (tương thích 100% Hermes); áp dụng Rejection Sampling triệt để cho mọi bước chọn ký tự & Fisher-Yates shuffle.
    - `App.tsx`: Dùng `SafeAreaProvider` + `SafeAreaView` từ `react-native-safe-area-context` và thêm tùy chọn **"Đổi địa chỉ Server (IP / Cloud)"** (lưu bền vững trong AsyncStorage) để đổi IP Backend trực tiếp trên iPhone mà không cần build lại `.ipa`.
  - **Tự động hóa build `.ipa` trên macOS Cloud miễn phí**: Tạo workflow `.github/workflows/build-ios-ipa.yml` chạy trên `macos-15` để `npm ci` -> `pod install` -> `xcodebuild` unsigned Release `.app` -> đóng gói `SecureVault-iOS-Unsigned.ipa` tải trực tiếp về cài lên iPhone qua Sideloadly / AltStore.
  - **Kiểm chứng**: `tsc --noEmit` đạt 0 lỗi; Metro đóng gói thành công bản iOS release bundle (`main.jsbundle`); rà soát bảo mật không còn phụ thuộc Expo hay `Math.random()`.
- **Files tác động**:
  - `mobile/` (Chuyển toàn bộ sang React Native 0.89.1 CLI thuần kèm `ios/`, `android/`)
  - `mobile/index.js`, `mobile/package.json`, `mobile/App.tsx`
  - `mobile/ios/SecureVault/Info.plist`, `mobile/ios/SecureVault.xcodeproj/project.pbxproj`
  - `mobile/src/storage/secureEnclave.ts`, `mobile/src/storage/localVault.ts`
  - `mobile/src/utils/clipboardUtils.ts`, `mobile/src/api/client.ts`
  - `mobile/src/crypto/kdf.ts`, `mobile/src/crypto/cipher.ts`, `mobile/src/crypto/generator.ts`
  - `mobile/src/types/global.d.ts`, `mobile/src/components/PasswordItemCard.tsx`
  - `.github/workflows/build-ios-ipa.yml` (Tạo mới)
  - `start-mobile.ps1`, `.gitignore`, `PROJECT_STATE.md`
- **Kế hoạch bước tiếp theo**: Push mã nguồn lên GitHub -> chạy workflow **Build iOS IPA** trên tab Actions -> tải `SecureVault-iOS-Unsigned.ipa` -> cài vào iPhone 12 Pro Max bằng Sideloadly trên Windows.

### [2026-12-25] - Khởi chạy lại toàn bộ dự án & Cập nhật IP Wi-Fi / Script khởi động
- **Người thực hiện**: Antigravity & User.
- **Nội dung công việc**:
  - Kiểm tra trạng thái hệ thống: MySQL (`MySQL80`) đang chạy trên cổng `3306`; phát hiện IP Wi-Fi của máy tính đã thay đổi từ `10.10.114.150` sang `10.10.133.195`.
  - Cập nhật `DEFAULT_API_BASE_URL` trong `mobile/src/api/client.ts` sang `http://10.10.133.195:8080/api` để iPhone 12 Pro Max kết nối được với Backend.
  - Nâng cấp `start-backend.ps1` và `start-pwa.ps1` tự động dò tìm Java (ưu tiên `PATH` -> `JAVA_HOME` -> IntelliJ JBR `25.0.5.1`) và tự động lấy IP Wi-Fi hiện tại thay vì gán cứng IP cũ.
  - Sửa `start-mobile.ps1` dùng `npx.cmd` để tránh lỗi PowerShell Execution Policy khi chạy `npx.ps1`.
  - Khởi động thành công Backend Spring Boot (JVM `-Xms128m -Xmx256m -XX:+UseG1GC`, RAM thực tế ~50MB / 256MB) tại cổng `8080` và Expo Metro Bundler tại cổng `8081`, xác minh cả hai đều phản hồi bình thường qua IP LAN `10.10.133.195`.
- **Files tác động**:
  - `mobile/src/api/client.ts`
  - `start-backend.ps1`
  - `start-mobile.ps1`
  - `start-pwa.ps1`
  - `PROJECT_STATE.md`
- **Kế hoạch bước tiếp theo**: Người dùng mở Expo Go trên iPhone 12 Pro Max nhập URL `exp://10.10.133.195:8081` (hoặc mở PWA tại `http://10.10.133.195:8080`) để kiểm thử và sử dụng ứng dụng.

### [2026-11-13] - Chuyển đổi toàn diện sang Progressive Web App (PWA) & Magic Clipboard iPhone -> Windows
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - **Loại bỏ hoàn toàn Expo Go**: Chuyển đổi giao diện sang chuẩn Progressive Web App (PWA) phục vụ trực tiếp từ Spring Boot Backend (`src/main/resources/static`). Người dùng cài đặt trực tiếp vào màn hình chính iPhone 12 Pro Max chỉ với 1 chạm qua Safari ("Add to Home Screen").
  - **Native Apple Face ID qua WebAuthn**: Tích hợp Apple WebAuthn (`navigator.credentials.create`/`get` với `authenticatorAttachment: 'platform'`) trên đường truyền HTTPS tin cậy được tạo tự động bởi Cloudflare Tunnel (`cloudflared`). Mở khóa ứng dụng và mở xem mật khẩu (ổ khóa `🔒`) trực tiếp bằng Face ID native của iOS, kèm bàn phím PIN 4 số dự phòng.
  - **Universal Magic Clipboard (iPhone -> PC Windows)**: Tích hợp nút "Gửi PC" trực tiếp trên từng thẻ mật khẩu và modal sinh mật khẩu. Khi người dùng bấm "Gửi PC" trên iPhone, backend Spring Boot (`ClipboardSyncController`) lập tức nạp mật khẩu vào Windows Clipboard. Người dùng chỉ cần ấn `Ctrl + V` trên máy tính để đăng nhập ngay mà không phải gõ tay mật khẩu phức tạp! Hẹn giờ tự động xóa Clipboard sau 45 giây.
  - **Tối giản giao diện theo yêu cầu**: 
    - Form thêm/sửa chỉ gồm 3 trường: Tiêu đề, Tên đăng nhập, Mật khẩu (loại bỏ hoàn toàn URL trang web và ghi chú rườm rà).
    - Bộ chọn danh mục dạng nút Chip trượt ngang (`Ngân hàng`, `Mạng xã hội`, `Email & Công việc`, `Khác`).
    - Biểu tượng con mắt được thay thế bằng ổ khóa `🔒` / `🔓`.
  - **Tối ưu RAM máy tính**: Spring Boot chạy chỉ tốn ~79MB RAM (nhỏ hơn nhiều so với hạn mức 256MB).
  - **Script 1 chạm `start-pwa.ps1`**: Tự động bật MySQL, Spring Boot, và Cloudflare Tunnel, in sẵn link HTTPS để quét/mở ngay trên iPhone.
### [2026-11-13] - Chuyển lại về Expo Go & Tối ưu hóa toàn diện theo yêu cầu người dùng
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - **Quay trở lại Expo Go theo yêu cầu**: 
    - Khôi phục và hoàn thiện toàn bộ mã nguồn React Native trong `D:\Personal\secure-vault\mobile`.
    - Viết lại script khởi động tiện lợi `start-mobile.ps1` (`npx expo start -c`) và `start-backend.ps1`.
  - **Khắc phục lỗi Face ID nhảy sang mật khẩu máy**:
    - Trong `mobile/src/storage/secureEnclave.ts`: Đặt `disableDeviceFallback: true`. Nhờ đó iOS không bao giờ tự ý chuyển sang giao diện nhập mật khẩu máy Apple, mà bắt buộc quét Face ID native bằng camera TrueDepth của iPhone 12 Pro Max. Nếu không quét được hoặc hủy, ứng dụng tự mở `PinPromptModal` (mã PIN 4 số của Secure Vault).
  - **Cập nhật giao diện tối giản đúng ý người dùng**:
    - Thay thế icon con mắt bằng ổ khóa `🔒` / `🔓` kèm bộ đếm tự động ẩn sau 30 giây.
    - Modal Thêm/Sửa chỉ còn đúng 3 trường: **Tiêu đề**, **Tên đăng nhập**, **Mật khẩu** + Bộ chọn Danh mục dạng Chip (`Ngân hàng`, `Mạng xã hội`, `Email & Công việc`, `Khác`).
    - Bổ sung nút **"Gửi PC"** ngay trên thẻ mật khẩu: Chạm vào trên iPhone là nạp thẳng vào Windows Clipboard để bấm `Ctrl + V` trên máy tính!
    - Hỗ trợ đăng ký bằng tên thường (như `nhat`) mà không bắt buộc email.
- **Files tác động**:
  - `mobile/src/storage/secureEnclave.ts` (`disableDeviceFallback: true`)
  - `mobile/App.tsx` (Cập nhật nhãn và placeholder)
  - `start-backend.ps1` (Khởi động JAR siêu tốc)
  - `start-mobile.ps1` (Khởi động Expo)
  - `PROJECT_STATE.md` (Cập nhật tiến độ)
- **Kế hoạch bước tiếp theo**: Hướng dẫn người dùng chạy Expo Go và quét mã QR bằng iPhone 12 Pro Max.
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - **Tạo Endpoint Ping chống ngủ đông**: Thêm `@GetMapping({"/api/ping", "/ping"})` trong `HealthController.java` và cấp quyền truy cập mở trong `SecurityConfig.java`. Cho phép cron-job.org hoặc UptimeRobot gọi định kỳ 10 phút/lần để giữ Render Web Service luôn thức 24/7/365.
  - **Đóng gói Dockerfile chuẩn Render (Tối ưu 512MB RAM)**: Viết multi-stage Dockerfile với Alpine Linux, JRE 21, cờ JVM `-Xms128m -Xmx384m -XX:+UseG1GC` và tự động nhận biến môi trường `$PORT` của Render.
  - **Hỗ trợ cơ sở dữ liệu đa nền tảng (PostgreSQL & MySQL)**:
    - Bổ sung PostgreSQL driver vào `backend/pom.xml`.
    - Viết `DataSourceConfig.java` tự động chuyển đổi chuỗi kết nối `postgres://` của Render thành chuẩn JDBC `jdbc:postgresql://`.
  - **Thiết lập Magic Clipboard qua Cloud**:
    - Cập nhật `ClipboardSyncController.java` bổ sung endpoint `GET /api/sync/clipboard/poll?since=timestamp`.
    - Viết script `sync-pc-client.ps1` chạy ngầm siêu nhẹ trên laptop Windows để đón mật khẩu từ iPhone đẩy về Render.
  - **Khởi tạo Git Repository & Render Blueprint**:
    - Tạo `render.yaml` hỗ trợ triển khai 1 chạm cả Web Service và Cloud Database.
    - Khởi tạo git commit đầu tiên, sẵn sàng đẩy lên GitHub để Render tự động build.
- **Files tác động**:
  - `Dockerfile` (Tạo mới ở thư mục gốc và backend)
  - `render.yaml` (Tạo mới)
  - `sync-pc-client.ps1` (Tạo mới)
  - `.gitignore` (Tạo mới)
  - `backend/pom.xml` (Thêm PostgreSQL driver)
  - `backend/src/main/resources/application.yml` (Hỗ trợ $PORT và Cloud Database)
  - `backend/src/main/java/com/securevault/controller/HealthController.java` (Thêm /api/ping)
  - `backend/src/main/java/com/securevault/controller/ClipboardSyncController.java` (Thêm polling endpoint)
  - `backend/src/main/java/com/securevault/config/SecurityConfig.java`
  - `backend/src/main/java/com/securevault/config/DataSourceConfig.java`
- **Kế hoạch bước tiếp theo**: Hướng dẫn người dùng tạo repository trên GitHub, kết nối Render và cài đặt Cron-job chống ngủ.
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - **Chẩn đoán nguyên nhân lỗi đăng ký**:
    1. Người dùng nhập tên tài khoản dạng thông thường (như `nhat`) thay vì định dạng email $\rightarrow$ Backend cũ có `@Email` chặn và trả về lỗi 400 mà không có thông báo rõ ràng. Đã gỡ bỏ ràng buộc `@Email` trên `RegisterRequest.java`, cho phép đăng ký bằng bất kỳ tên tài khoản hay email nào.
    2. Thêm `GlobalExceptionHandler.java` trả về thông báo tiếng Việt thân thiện, rõ ràng khi tài khoản đã tồn tại hoặc lỗi dữ liệu.
    3. Chuyển hàm `registerWebAuthnFaceId()` trong `index.html` sang dạng chạy nền (non-blocking), không làm đơ giao diện ở nút "Đang xử lý AES-256...".
    4. Giảm số vòng lặp KDF PBKDF2 từ 600,000 xuống 100,000 trên giao diện web (tốc độ băm chỉ còn 76ms, không làm đơ trình duyệt mobile).
  - **Đóng gói file JAR thực thi độc lập**:
    - Build thành công `target/secure-vault-backend-1.0.0-SNAPSHOT.jar`. Khởi động bằng `java -jar` chỉ mất 1.5 giây (thay vì 15 giây qua Maven).
    - Cập nhật script `start-pwa.ps1` chạy trực tiếp file JAR và Cloudflare Tunnel, hỗ trợ cả 2 chế độ:
      + **Chế độ HTTPS Cloudflare (Khuyên dùng)**: Hỗ trợ Face ID native Apple trực tiếp.
      + **Chế độ Mạng nội bộ Wi-Fi (10.10.114.150:8080)**: Dùng mã PIN 4 số mở nhanh, không phụ thuộc kết nối Internet.
- **Files tác động**:
  - `backend/src/main/java/com/securevault/dto/RegisterRequest.java` (Gỡ @Email)
  - `backend/src/main/java/com/securevault/service/AuthService.java` (Thông báo tiếng Việt rõ ràng)
  - `backend/src/main/java/com/securevault/exception/GlobalExceptionHandler.java` (Tạo mới)
  - `backend/src/main/resources/static/index.html` (Non-blocking WebAuthn, 100k iterations, thông báo lỗi tiếng Việt)
  - `start-pwa.ps1` (Khởi động qua file JAR tối ưu)
  - `PROJECT_STATE.md` (Cập nhật tiến độ)
- **Kế hoạch bước tiếp theo**: Người dùng thử đăng ký với tên `nhat` hoặc email bất kỳ trên đường link HTTPS hoặc IP nội bộ.
  - `backend/src/main/resources/static/manifest.json` (Cấu hình PWA standalone)
  - `backend/src/main/resources/static/sw.js` (Service Worker cache offline)
  - `backend/src/main/java/com/securevault/config/SecurityConfig.java` (Cấu hình permitAll cho static assets và sync API)
  - `backend/src/main/java/com/securevault/controller/ClipboardSyncController.java`
  - `PROJECT_STATE.md` (Cập nhật tiến độ)
- **Kế hoạch bước tiếp theo**: Hướng dẫn người dùng mở link HTTPS trên iPhone 12 Pro Max, thêm vào Home Screen và trải nghiệm Face ID + Magic Clipboard.

### [2026-11-13] - Nâng cấp Face ID trực tiếp khi mở xem mật khẩu (One-tap Biometric Reveal)
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - Tích hợp Face ID trực tiếp vào nút Ổ Khóa (`🔒`): Khi người dùng bấm vào ổ khóa để xem mật khẩu, ứng dụng lập tức kích hoạt camera TrueDepth của iPhone 12 Pro Max quét Face ID trong chớp mắt.
  - Tự động fallback: Nếu Face ID bị hủy hoặc không nhận diện được, ứng dụng tự động mở `PinPromptModal` để nhập mã PIN 4 số dự phòng (kèm nút bấm quét lại Face ID bất cứ lúc nào).
  - Tự động ẩn mật khẩu sau 30 giây để bảo vệ sự riêng tư.
- **Files tác động**:
  - `mobile/src/components/PasswordItemCard.tsx` (Tích hợp Face ID trực tiếp)
  - `mobile/src/components/PinPromptModal.tsx` (Thêm nút quét lại Face ID)
- **Kế hoạch bước tiếp theo**: Người dùng thử nghiệm bấm ổ khóa 🔒 trên iPhone để mở mật khẩu bằng Face ID.

### [2026-11-13] - Hoàn thành Giai đoạn 2 & 3: Mobile App Expo & Bộ Tính Năng Thông Minh
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - Khởi tạo hoàn tất ứng dụng React Native với Expo SDK 58 trong `D:\Personal\secure-vault\mobile`.
  - Cài đặt và tích hợp toàn bộ các thư viện mật mã cao cấp `@noble/ciphers` (AES-256-GCM) và `@noble/hashes` (PBKDF2, SHA-256, SHA-1).
  - Viết module `kdf.ts`: Tách Master Key thành Encryption Key (lưu trên máy) và Auth Hash (gửi lên backend).
  - Viết module `cipher.ts`: Mã hóa và giải mã JSON payload bằng AES-256-GCM với 12-byte IV ngẫu nhiên và 16-byte Auth Tag.
  - Viết module `generator.ts`: Thuật toán sinh mật khẩu CSPRNG khử Modulo Bias bằng Rejection Sampling và Fisher-Yates Shuffle, hỗ trợ loại trừ ký tự nhầm lẫn (`0/O`, `1/l`) và Preset chuẩn ngân hàng.
  - Viết module `hibp.ts`: Quét rò rỉ Dark Web qua HaveIBeenPwned API với chuẩn k-Anonymity (chỉ gửi 5 ký tự đầu của SHA-1 hash).
  - Viết module `secureEnclave.ts`: Lưu trữ khóa an toàn trong iOS Keychain, hỗ trợ Face ID trên iPhone 12 Pro Max và mã PIN 4 số.
  - Viết module `localVault.ts`: Lưu trữ dữ liệu mã hóa cục bộ qua AsyncStorage, cho phép xem mật khẩu Offline 100% khi mất mạng.
  - Viết module `clipboardUtils.ts`: Tự động xóa bộ nhớ tạm (Clipboard) sau 45 giây sau khi copy.
  - Xây dựng giao diện `App.tsx`, `LockScreen.tsx`, `PasswordItemCard.tsx`, `PasswordGeneratorModal.tsx`, `AddEditModal.tsx`.
  - Biên dịch và đóng gói Metro Bundler cho iOS thành công 100% (`iOS Bundled index.ts - 636 modules, 1.1MB`).
- **Files tác động**:
  - `start-backend.ps1` (Tạo mới - Script 1 chạm khởi động backend)
  - `start-mobile.ps1` (Tạo mới - Script 1 chạm khởi động Expo)
  - `README.md` (Cập nhật hướng dẫn chạy)
  - `mobile/package.json`
  - `mobile/App.tsx`
  - `mobile/src/types/vault.ts`
  - `mobile/src/crypto/kdf.ts`
  - `mobile/src/crypto/cipher.ts`
  - `mobile/src/crypto/generator.ts`
  - `mobile/src/crypto/hibp.ts`
  - `mobile/src/storage/secureEnclave.ts`
  - `mobile/src/storage/localVault.ts`
  - `mobile/src/api/client.ts`
  - `mobile/src/utils/clipboardUtils.ts`
  - `mobile/src/components/LockScreen.tsx`
  - `mobile/src/components/PasswordItemCard.tsx`
  - `mobile/src/components/PasswordGeneratorModal.tsx`
  - `mobile/src/components/AddEditModal.tsx`
- **Kế hoạch bước tiếp theo**: Hướng dẫn người dùng quét mã QR mở ứng dụng trên iPhone 12 Pro Max và chạy Backend Spring Boot.

### [2026-11-13] - Hoàn thành Giai đoạn 1: Backend Spring Boot 3 & MySQL
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - Khởi tạo thành công toàn bộ mã nguồn Backend Spring Boot 3 (`com.securevault`) trong `D:\Personal\secure-vault\backend`.
  - Cấu hình bảo mật Zero-Knowledge: Đăng ký & Đăng nhập bằng `Auth Hash` băm kép qua BCrypt; Server không bao giờ biết Master Password.
  - Xây dựng đầy đủ các Entity (`User`, `VaultItem`, `Category`, `UserDevice`), Repositories, Services, Controllers.
  - Cấu hình HikariCP tối ưu RAM (pool size 5) và endpoints `/api/health` giám sát RAM tiêu thụ.
  - Tạo `PasswordRotationScheduler` tự động quét các mật khẩu quá 180 ngày (6 tháng) lúc 8:00 AM mỗi ngày.
  - Cài đặt Maven Wrapper (`mvnw`, `mvnw.cmd`) và biên dịch thành công 100% (`BUILD SUCCESS`).
- **Files tác động**:
  - `backend/pom.xml`
  - `backend/src/main/resources/application.yml`
  - `backend/src/main/resources/schema.sql`
  - `backend/src/main/java/com/securevault/SecureVaultApplication.java`
  - `backend/src/main/java/com/securevault/entity/*` (User, VaultItem, Category, UserDevice)
  - `backend/src/main/java/com/securevault/repository/*`
  - `backend/src/main/java/com/securevault/dto/*`
  - `backend/src/main/java/com/securevault/security/*` (JwtService, UserDetailsServiceImpl)
  - `backend/src/main/java/com/securevault/config/*` (SecurityConfig, JwtAuthenticationFilter)
  - `backend/src/main/java/com/securevault/service/*` (AuthService, VaultService, CategoryService)
  - `backend/src/main/java/com/securevault/controller/*` (AuthController, VaultController, CategoryController, HealthController)
  - `backend/src/main/java/com/securevault/scheduler/PasswordRotationScheduler.java`
- **Kế hoạch bước tiếp theo**: Bắt đầu triển khai **Giai đoạn 2: Khởi tạo Mobile App React Native (Expo) và Thiết lập mô-đun mã hóa đầu-cuối AES-256-GCM + Argon2id cho iPhone 12 Pro Max**.

### [2026-11-13] - Khởi tạo Khung Kiến trúc & Bộ Quy Tắc Dự Án
- **Người thực hiện**: Antigravity Lead Security Architect & User.
- **Nội dung công việc**:
  - Thống nhất toàn bộ quyết định kiến trúc: React Native Expo + Spring Boot 3 (Java 21) + MySQL trên máy 8GB RAM + iPhone 12 Pro Max.
  - Tạo cấu trúc thư mục Monorepo tại `D:\Personal\secure-vault`.
  - Ban hành bộ quy tắc bắt buộc `AGENTS.md` (Quy định bắt buộc đọc/ghi `PROJECT_STATE.md`, chuẩn Zero-Knowledge, tối ưu RAM và Conventional Commits).
  - Khởi tạo file bộ não `PROJECT_STATE.md`.
  - Khởi tạo tài liệu dự án `README.md`.
  - Tạo skill `.agents/skills/vault-workflow/SKILL.md`.
- **Files tác động**:
  - `D:\Personal\secure-vault\AGENTS.md` (Tạo mới)
  - `D:\Personal\secure-vault\PROJECT_STATE.md` (Tạo mới)
  - `D:\Personal\secure-vault\README.md` (Tạo mới)
  - `D:\Personal\secure-vault\.agents\skills\vault-workflow\SKILL.md` (Tạo mới)

