# Ứng dụng Quản lý Công việc (Todo List)

Ứng dụng Todo List Full-stack với Spring Boot Backend và Vanilla JavaScript Frontend.

## Công nghệ sử dụng

**Backend:**
- Java 17
- Spring Boot 4.0.1 (REST API)
- PostgreSQL 16
- Docker & Docker Compose

**Frontend:**
- HTML, CSS, JavaScript (Vanilla - không framework)
- Live Server (VS Code Extension)

## Yêu cầu hệ thống

### Backend
- **Docker** và **Docker Compose** (bắt buộc)
- Không cần cài Java, Maven, PostgreSQL

### Frontend
- **VS Code** với extension **Live Server**

## Hướng dẫn chạy ứng dụng

### 1. Tải và giải nén

- Download file ZIP từ repository
- Giải nén ra, bạn sẽ có 2 thư mục:
  - `ToDoList/` - Backend
  - `TodoList_FE/` - Frontend

### 2. Chạy Backend

**Bước 1:** Mở IntelliJ hoặc VS Code → **File** → **Open Folder** → Chọn thư mục `ToDoList`

**Bước 2:** Mở Terminal trong VS Code (`Ctrl + ~`) và chạy:

```bash
docker-compose up -d
```

Chờ Docker tải image và khởi động (lần đầu sẽ mất vài phút).

Backend API sẽ chạy tại: **http://localhost:8080**

Kiểm tra backend đã chạy: http://localhost:8080/api/tasks

### 3. Chạy Frontend

**Bước 1:** Đóng folder Backend, mở folder mới → **File** → **Open Folder** → Chọn thư mục `TodoList_FE`

**Bước 2:** Mở file `index.html`

**Bước 3:** Click chuột phải vào nội dung file → chọn **"Open with Live Server"**
- Hoặc nhấn `Alt + L` → `Alt + O`

Frontend sẽ tự động mở trình duyệt tại: **http://localhost:5500**

### 3. Dừng ứng dụng

**Dừng Backend:**
```bash
cd ToDoList
docker-compose down
```

**Dừng Frontend:**
- Nhấn nút "Port: 5500" ở thanh status bar VS Code
- Hoặc đóng tab trình duyệt

## API Endpoints

```
GET    /api/tasks                    # Lấy danh sách (có phân trang, tìm kiếm, lọc)
GET    /api/tasks/{id}               # Lấy chi tiết công việc
POST   /api/tasks                    # Tạo công việc mới
PUT    /api/tasks/{id}               # Cập nhật công việc
DELETE /api/tasks/{id}               # Xóa công việc
PATCH  /api/tasks/{id}/toggle        # Đổi trạng thái hoàn thành
```

Xem chi tiết API tại: http://localhost:8080/swagger-ui.html

## Cấu trúc dự án

```
.
├── ToDoList/              # Backend (Spring Boot)
│   ├── src/
│   ├── docker-compose.yml
│   ├── Dockerfile
│   └── pom.xml
│
└── TodoList_FE/           # Frontend (HTML/CSS/JS)
    ├── index.html
    ├── style.css
    └── app.js
```

## Troubleshooting

**Lỗi: Port 8080 đã được sử dụng**
- Dừng ứng dụng đang chạy trên port 8080
- Hoặc đổi port trong `docker-compose.yml`

**Lỗi: Frontend không kết nối được Backend**
- Kiểm tra Backend đã chạy: `docker ps`
- Kiểm tra API: http://localhost:8080/api/tasks
- Kiểm tra CORS đã được config trong Backend

**Live Server không hoạt động**
- Cài extension "Live Server" trong VS Code
- Khởi động lại VS Code
