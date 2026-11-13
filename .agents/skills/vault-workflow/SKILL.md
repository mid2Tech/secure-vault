---
name: vault-workflow
description: Chuẩn hóa quy trình phát triển, tự động nạp & đồng bộ bộ não dự án (PROJECT_STATE.md), kiểm toán bảo mật Zero-Knowledge và thực thi tiết kiệm RAM cho dự án Secure Vault.
---

# 🛠️ VAULT WORKFLOW & AI ASSISTANT SKILL

Skill này cung cấp các quy trình mẫu (Standard Operating Procedures - SOP) để mọi AI Agent hoặc lập trình viên luôn duy trì đúng hướng, không bao giờ quên bối cảnh dự án, và bảo vệ tuyệt đối kiến trúc bảo mật.

---

## 🔄 WORKFLOW 1: NẠP LẠI NGỮ CẢNH DỰ ÁN (START SESSION)

Trước khi thực hiện bất kỳ yêu cầu nào từ người dùng, hãy làm theo các bước:

1. **Đọc bộ não sống**: Mở file `D:\Personal\secure-vault\PROJECT_STATE.md`.
2. **Xác định vị trí hiện tại**:
   - Kiểm tra **Bảng theo dõi tiến độ (Live Roadmap)** xem Giai đoạn nào đang được thực hiện.
   - Tìm việc dở dang gần nhất trong mục **Nhật ký phiên làm việc (Session Changelog)**.
3. **Đối chiếu quy tắc**: Mở file `D:\Personal\secure-vault\AGENTS.md` để đảm bảo nắm rõ các giới hạn bảo mật và tài nguyên.
4. **Phản hồi người dùng**: Xác nhận ngắn gọn trạng thái hiện tại trước khi bắt tay vào code.

---

## 💾 WORKFLOW 2: ĐỒNG BỘ TRẠNG THÁI (END TASK / WRAP UP)

Ngay sau khi hoàn thành một tác vụ (viết code, tạo file, sửa lỗi):

1. **Cập nhật Roadmap**:
   - Đổi `[ ]` thành `[x]` ở các mục công việc vừa hoàn thành trong `PROJECT_STATE.md`.
2. **Ghi nhật ký làm việc**:
   - Chèn thêm 1 mục vào phần `3. NHẬT KÝ PHIÊN LÀM VIỆC`:
   ```markdown
   ### [YYYY-MM-DD] - <Tên đầu việc vừa làm>
   - **Người thực hiện**: Antigravity & User.
   - **Nội dung công việc**: <Mô tả ngắn gọn những gì đã làm>.
   - **Files tác động**: <Danh sách các file được tạo mới hoặc chỉnh sửa>.
   - **Kế hoạch bước tiếp theo**: <Đầu việc cụ thể cần làm tiếp theo>.
   ```
3. **Thông báo hoàn thành**: Chỉ thông báo cho người dùng sau khi đã hoàn tất cập nhật file này.

---

## 🔒 WORKFLOW 3: KIỂM TOÁN BẢO MẬT ZERO-KNOWLEDGE (SECURITY AUDIT)

Bất cứ khi nào tạo API mới, DTO mới hoặc viết code mã hóa:

1. **Rà soát Plaintext**:
   - Có trường nào tên `password`, `plainPassword`, `secret` trong DTO gửi từ Mobile lên Backend không? -> Nếu có: **LẬP TỨC HỦY BỎ** và đổi thành `encryptedPayload`, `iv`, `authTag`.
2. **Kiểm tra Log**:
   - Đảm bảo `console.log()` hoặc `logger.info()` không bao giờ in ra Master Password hay dữ liệu giải mã.
3. **Kiểm tra CSPRNG**:
   - Các hàm sinh ngẫu nhiên có dùng `crypto.getRandomValues()` hay không? Tuyệt đối không dùng `Math.random()`.
4. **Kiểm tra HIBP Breach API**:
   - Đảm bảo chỉ gửi đúng 5 ký tự đầu của SHA-1 hash lên HaveIBeenPwned.

---

## ⚡ WORKFLOW 4: KHỞI ĐỘNG HỆ THỐNG TIẾT KIỆM RAM (8GB RAM OPTIMIZATION)

Khi hướng dẫn người dùng chạy dự án:

1. **Backend**:
   - Luôn sử dụng lệnh:
     ```powershell
     cd D:\Personal\secure-vault\backend
     ./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Xms128m -Xmx256m -XX:+UseG1GC"
     ```
   - Tuyệt đối không để JVM nhận cấu hình heap mặc định (có thể chiếm 2GB - 4GB RAM).
2. **Mobile**:
   - Luôn hướng dẫn mở bằng **Expo Go** trên iPhone 12 Pro Max qua mã QR:
     ```powershell
     cd D:\Personal\secure-vault\mobile
     npx expo start
     ```
   - Nhắc người dùng không cần bật bất kỳ máy ảo (emulator) nào trên máy tính.

