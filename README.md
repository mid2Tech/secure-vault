# 🛡️ Secure Vault: Zero-Knowledge Password Manager

> Ứng dụng Quản lý Mật khẩu Thông minh, Bảo mật Chuẩn Zero-Knowledge, Tối ưu hóa Bộ nhớ dành riêng cho iPhone 12 Pro Max.

---

## 🌟 ĐẶC ĐIỂM NỔI BẬT

- **Bảo mật Zero-Knowledge**: Mọi dữ liệu (mật khẩu, ghi chú, tên đăng nhập) được mã hóa bằng **AES-256-GCM** và **Argon2id** trực tiếp trên iPhone trước khi truyền qua mạng. Server Java và MySQL hoàn toàn không biết mật khẩu gốc của bạn.
- **Mở khóa siêu tốc & Offline 100%**: Mở khóa bằng **Face ID** kết hợp **Mã PIN 4 số** (lưu trữ khóa an toàn trong iOS Secure Enclave). Mất mạng vẫn xem được mật khẩu bình thường; khi có mạng lại tự động đồng bộ.
- **Thuật toán sinh mật khẩu CSPRNG**: Tạo chuỗi ngẫu nhiên chuẩn mật mã, loại trừ ký tự dễ nhầm (`0/O`, `1/l`), có chế độ tương thích ngân hàng (giới hạn ký tự đặc biệt).
- **Radar rò rỉ Dark Web (HaveIBeenPwned)**: Kiểm tra mật khẩu bị lộ trên mạng thông qua chuẩn bảo mật **k-Anonymity** (chỉ gửi 5 ký tự đầu của SHA-1 hash).
- **Nhắc nhở đổi mật khẩu 6 tháng**: Thông báo đẩy trên iPhone + huy hiệu đếm ngược ngày hết hạn trong app + nút 1 chạm mở thẳng trang đổi mật khẩu của dịch vụ.
- **Bảo vệ riêng tư**: Tự động xóa bộ nhớ tạm (Clipboard) sau 45s, tự động làm mờ màn hình khi chuyển ứng dụng đa nhiệm trên iOS.

---

## 🛠️ CÔNG NGHỆ SỬ DỤNG

| Thành phần | Công nghệ | Mục đích |
| :--- | :--- | :--- |
| **Mobile App (Client)** | React Native (Expo SDK) | Giao diện 120fps siêu mượt cho iPhone 12 Pro Max, code trên Windows |
| **Backend Server** | Spring Boot 3 (Java 21) | REST API, quản lý đồng bộ Vault mã hóa, lên lịch nhắc nhở 6 tháng |
| **Database** | MySQL | Lưu trữ dữ liệu mã hóa, Salt, IV, Token thông báo |
| **Kiến trúc phát triển** | Monorepo (`/backend` + `/mobile`) | Phát triển đồng bộ, quản lý quy tắc tập trung |
| **Cấu hình tối ưu máy** | Windows 8GB RAM | JVM `-Xmx256m`, MySQL buffer pool 128MB, test qua Expo Go thật |

---

## 📂 CẤU TRÚC THƯ MỤC DỰ ÁN

```
secure-vault/
├── AGENTS.md                  # Bộ quy tắc ứng xử bắt buộc dành cho AI Agent
├── PROJECT_STATE.md           # Bộ não sống theo dõi tiến độ & nhật ký phiên làm việc
├── README.md                  # Tài liệu tổng quan dự án
├── .agents/
│   └── skills/
│       └── vault-workflow/    # Bộ kỹ năng chuẩn hóa quy trình dev & bảo mật
│           └── SKILL.md
├── backend/                   # Mã nguồn Spring Boot 3 (Java 21)
└── mobile/                    # Mã nguồn React Native (Expo)
```

---

## 🚀 HƯỚNG DẪN CÀI ĐẶT & CHẠY DỰ ÁN (TIẾT KIỆM RAM)

### Cách 1: Dùng script chạy nhanh 1 chạm (Khuyên dùng)
Tại thư mục gốc `D:\Personal\secure-vault`, mở PowerShell và gõ:
- Khởi động Backend:
  ```powershell
  .\start-backend.ps1
  ```
- Khởi động Mobile App:
  ```powershell
  .\start-mobile.ps1
  ```

---

### Cách 2: Chạy thủ công từng thư mục

#### 1. Chạy Backend Spring Boot 3
```powershell
cd D:\Personal\secure-vault\backend
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Xms128m -Xmx256m -XX:+UseG1GC"
```

#### 2. Chạy Mobile App (React Native Expo) trên iPhone 12 Pro Max
1. Cài đặt ứng dụng **Expo Go** miễn phí từ App Store trên iPhone 12 Pro Max.
2. Tại máy tính Windows:
```powershell
cd D:\Personal\secure-vault\mobile
npx expo start
```
3. Mở Camera trên iPhone 12 Pro Max quét mã QR hiển thị ở Terminal để mở app ngay trên điện thoại!

---

## 📜 QUY TẮC PHÁT TRIỂN & ĐÓNG GÓP
- Mọi nhà phát triển hoặc AI Agent khi tham gia vào dự án **BẮT BUỘC** phải tuân theo hướng dẫn tại [AGENTS.md](file:///D:/Personal/secure-vault/AGENTS.md) và cập nhật tiến độ vào [PROJECT_STATE.md](file:///D:/Personal/secure-vault/PROJECT_STATE.md).

