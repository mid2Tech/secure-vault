# 🛡️ PROJECT RULES & AI CONDUCT: SECURE VAULT

> **Dự án**: Zero-Knowledge Password Manager (Monorepo)  
> **Áp dụng cho**: Mọi AI Agent (Antigravity) hoạt động trong workspace này  
> **Mục tiêu**: Đảm bảo AI không bao giờ bị quên ngữ cảnh, tuyệt đối tuân thủ bảo mật Zero-Knowledge, và kiểm soát nghiêm ngặt tài nguyên cho máy 8GB RAM.

---

## 🔴 1. QUY TẮC BẮT BUỘC SỐ 1: PHỤC HỒI NGỮ CẢNH (MANDATORY CONTEXT RESTORATION)
- **KHI BẮT ĐẦU MỖI PHIÊN MỚI HOẶC TRẢ LỜI YÊU CẦU MỚI**:
  - Agent **BẮT BUỘC** phải đọc file `PROJECT_STATE.md` tại thư mục gốc trước khi thực hiện bất kỳ hành động nào (code, refactor, lên kế hoạch).
  - Không được suy đoán trạng thái dự án khi chưa đọc `PROJECT_STATE.md`.
  - Mọi câu trả lời liên quan đến tiến độ phải dựa trên thông tin thực tế từ file này.

---

## 🔴 2. QUY TẮC BẮT BUỘC SỐ 2: ĐỒNG BỘ TRẠNG THÁI (MANDATORY STATE UPDATE)
- **SAU KHI HOÀN THÀNH MỖI TÁC VỤ HOẶC CHỈNH SỬA CODE**:
  - Agent **BẮT BUỘC** phải cập nhật lại file `PROJECT_STATE.md` ngay lập tức trước khi thông báo hoàn thành cho người dùng.
  - Nội dung cập nhật phải bao gồm:
    1. Đánh dấu `[x]` vào các mục checklist đã làm xong.
    2. Ghi thêm 1 mục vào phần **Nhật ký phiên làm việc (Session Changelog)** gồm: Thời gian, Nội dung công việc, Danh sách file đã sửa/tạo mới, và Việc tiếp theo cần làm.
  - **Nghiêm cấm** kết thúc lượt trao đổi mà không cập nhật `PROJECT_STATE.md`.

---

## 🔴 3. QUY TẮC BẢO MẬT BẤT BIẾN: ZERO-KNOWLEDGE ARCHITECTURE
1. **Plaintext tuyệt đối không rời khỏi Client (iPhone)**:
   - Toàn bộ việc mã hóa và giải mã mật khẩu, username, notes, URL PHẢI diễn ra 100% trên thiết bị người dùng bằng **AES-256-GCM**.
   - Khóa giải mã được sinh ra từ **Argon2id / PBKDF2** trên client và lưu trữ trong **iOS Secure Enclave / Keychain**.
2. **Backend Java & MySQL chỉ lưu trữ Ciphertext**:
   - Backend chỉ nhận và lưu `encrypted_payload`, `iv`, `auth_tag`, và metadata thời gian `last_rotated_at`.
   - Backend tuyệt đối KHÔNG có logic giải mã mật khẩu của người dùng.
3. **Kiểm tra rò rỉ (HaveIBeenPwned API)**:
   - Chỉ được phép dùng chuẩn **k-Anonymity**: Gửi duy nhất 5 ký tự đầu của mã băm SHA-1 lên API. Không bao giờ gửi toàn bộ mật khẩu hay toàn bộ chuỗi băm.
4. **Sinh mật khẩu an toàn (CSPRNG)**:
   - Bắt buộc dùng `crypto.getRandomValues` hoặc nguồn ngẫu nhiên phần cứng. Tuyệt đối cấm dùng `Math.random()`.
   - Luôn áp dụng Fisher-Yates shuffle và rejection sampling để loại trừ modulo bias.

---

## 🔴 4. KỶ LUẬT QUẢN LÝ BỘ NHỚ CHO MÁY 8GB RAM
1. **Backend Spring Boot 3**:
   - Luôn kèm cờ JVM giới hạn bộ nhớ: `-Xms128m -Xmx256m -XX:+UseG1GC`.
   - Không tích hợp các framework ngốn RAM không cần thiết.
2. **Cơ sở dữ liệu MySQL**:
   - Sử dụng MySQL cục bộ hoặc dịch vụ nhẹ, cấu hình `innodb_buffer_pool_size=128M`.
3. **Frontend React Native (Expo)**:
   - Kiểm thử trực tiếp trên iPhone 12 Pro Max thật qua ứng dụng **Expo Go**.
   - **Tuyệt đối cấm** gợi ý hoặc khởi động Android Studio Emulator hay iOS Simulator trên máy tính người dùng (tránh tràn 8GB RAM làm treo máy).

---

## 🔴 5. QUY CHUẨN GIT COMMIT (CONVENTIONAL COMMITS)
Mọi đề xuất commit hoặc lệnh commit phải tuân theo định dạng:
```
<type>(<scope>): <mô tả ngắn gọn bằng tiếng Việt hoặc tiếng Anh>

[Mô tả chi tiết lý do và thay đổi nếu có]
```
- **type** hợp lệ: `feat` (tính năng mới), `fix` (sửa lỗi), `security` (vá hoặc nâng cấp bảo mật), `refactor` (tối ưu mã), `docs` (tài liệu), `perf` (hiệu năng), `chore` (cấu hình/cài đặt).
- **scope** hợp lệ: `backend`, `mobile`, `crypto`, `db`, `rules`.
- *Ví dụ*: `feat(crypto): implement CSPRNG password generator with bank preset`

---

## 🔴 6. CHECKLIST TỰ KIỂM TRA TRƯỚC KHI BÀN GIAO (SELF-VERIFICATION)
Trước khi bàn giao bất kỳ đầu việc nào cho người dùng, Agent tự rà soát:
- [ ] Code có làm lộ bất kỳ dữ liệu nhạy cảm nào ra console/log hoặc lên backend không?
- [ ] Các tham số cấu hình RAM có được giữ ở mức tiết kiệm không?
- [ ] Đã kiểm tra các trường hợp biên (nhập sai PIN, mất mạng offline, nhập ký tự đặc biệt) chưa?
- [ ] Đã cập nhật file `PROJECT_STATE.md` chưa?

