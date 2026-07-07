# TaskFlow — Todo List Frontend

Ứng dụng quản lý công việc hiện đại, kết nối với **Java Spring Boot** backend.

## 🗂 Cấu trúc file

```
TodoList_FE/
├── index.html   # Giao diện chính
├── style.css    # Stylesheet (Dark glassmorphism)
├── app.js       # Logic & API calls
└── README.md
```

## 🔧 Cấu hình API

Mở file `app.js` và sửa dòng đầu tiên:

```js
const API_CONFIG = {
  BASE_URL: 'http://localhost:8080/api',  // ← Đổi port nếu cần
  ...
};
```

## 📡 API Endpoints cần có ở Spring Boot

| Method | URL                        | Mô tả                     |
|--------|----------------------------|---------------------------|
| GET    | `/api/todos`               | Lấy danh sách công việc   |
| POST   | `/api/todos`               | Tạo công việc mới         |
| PUT    | `/api/todos/{id}`          | Cập nhật công việc        |
| DELETE | `/api/todos/{id}`          | Xoá công việc             |
| PATCH  | `/api/todos/{id}/toggle`   | Đổi trạng thái hoàn thành |
| GET    | `/api/todos/search?q=...`  | Tìm kiếm (tuỳ chọn)       |

## 📦 DTO Format (TodoDTO)

```json
{
  "id": 1,
  "title": "Tên công việc",
  "description": "Mô tả (nullable)",
  "completed": false,
  "priority": "HIGH | MEDIUM | LOW",
  "dueDate": "2025-12-31",
  "createdAt": "2025-01-01T10:00:00",
  "updatedAt": "2025-01-01T10:00:00"
}
```

## 🌐 CORS — Spring Boot Config

Thêm vào Spring Boot để cho phép FE gọi API:

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("*")          // Thay bằng origin cụ thể khi deploy
            .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
            .allowedHeaders("*");
    }
}
```

## 🚀 Cách chạy

Chỉ cần mở `index.html` trực tiếp trên trình duyệt, hoặc dùng Live Server (VS Code extension).

> **Lưu ý**: Cần backend Spring Boot đang chạy tại cùng BASE_URL đã cấu hình.

## ⌨️ Phím tắt

| Phím          | Chức năng              |
|---------------|------------------------|
| `Ctrl + N`    | Thêm công việc mới     |
| `Ctrl + Enter`| Lưu khi đang mở modal  |
| `Escape`      | Đóng modal             |

## ✨ Tính năng

- ✅ Hiển thị danh sách công việc
- ✅ Thêm / Chỉnh sửa / Xoá công việc
- ✅ Đánh dấu hoàn thành / chưa hoàn thành
- ✅ Tìm kiếm realtime
- ✅ Lọc theo trạng thái (Tất cả / Đang làm / Hoàn thành)
- ✅ Lọc theo độ ưu tiên (Cao / Trung bình / Thấp)
- ✅ Sắp xếp linh hoạt (Ngày tạo, Tên, Hạn, Ưu tiên)
- ✅ Hạn hoàn thành + cảnh báo quá hạn
- ✅ Thống kê tiến độ
- ✅ Responsive (Mobile / Tablet / Desktop)
- ✅ Optimistic update (UX mượt mà)
- ✅ Toast notifications
- ✅ Xoá hàng loạt công việc đã hoàn thành
