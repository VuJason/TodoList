# Ứng dụng Quản lý Công việc (Todo List)

Ứng dụng Todo List được xây dựng bằng Spring Boot, cho phép người dùng quản lý danh sách công việc với đầy đủ các chức năng CRUD, tìm kiếm, lọc và phân trang.

## Tính năng

- ✅ Hiển thị danh sách công việc với phân trang
- ✅ Thêm công việc mới
- ✅ Chỉnh sửa công việc
- ✅ Xóa công việc (soft delete)
- ✅ Đánh dấu hoàn thành/chưa hoàn thành
- ✅ Tìm kiếm công việc theo tiêu đề hoặc mô tả
- ✅ Lọc theo trạng thái (hoàn thành/chưa hoàn thành)
- ✅ Sắp xếp dữ liệu (theo thời gian tạo, tiêu đề)
- ✅ RESTful API chuẩn
- ✅ Xử lý lỗi toàn cục
- ✅ Validation dữ liệu đầu vào

## Công nghệ sử dụng

- **Java 17**
- **Spring Boot 4.1.0**
  - Spring Web (REST API)
  - Spring Data JPA (ORM)
  - Spring Validation
- **PostgreSQL 16** (Database)
- **Lombok** (Giảm boilerplate code)
- **Maven** (Build tool)
- **Docker & Docker Compose** (Container)

## Yêu cầu hệ thống

- Java JDK 17 trở lên
- Maven 3.6+
- Docker & Docker Compose (để chạy PostgreSQL)
- Git

## Cài đặt và Chạy ứng dụng

### Bước 1: Clone repository

```bash
git clone <repository-url>
cd ToDoList
```

### Bước 2: Khởi động PostgreSQL bằng Docker

```bash
docker-compose up -d
```

Lệnh này sẽ:
- Tải image PostgreSQL 16 Alpine
- Tạo database `todolist`
- Khởi động PostgreSQL trên port `5432`
- Username: `postgres`, Password: `postgres`

Kiểm tra database đã chạy:

```bash
docker ps
```

### Bước 3: Build và chạy ứng dụng

**Cách 1: Sử dụng Maven Wrapper (khuyên dùng)**

Windows:
```cmd
mvnw.cmd clean install
mvnw.cmd spring-boot:run
```

Linux/Mac:
```bash
./mvnw clean install
./mvnw spring-boot:run
```

**Cách 2: Sử dụng Maven đã cài đặt**

```bash
mvn clean install
mvn spring-boot:run
```

Ứng dụng sẽ chạy tại: `http://localhost:8080`

### Bước 4: Kiểm tra ứng dụng

Mở trình duyệt hoặc Postman và truy cập:

```
GET http://localhost:8080/api/tasks
```

## API Endpoints

### 1. Lấy danh sách công việc

```http
GET /api/tasks?search={keyword}&completed={true|false}&sortBy={createdAt|title}&sortDirection={asc|desc}&page={0}&size={10}
```

**Query Parameters:**
- `search` (optional): Từ khóa tìm kiếm trong tiêu đề hoặc mô tả
- `completed` (optional): Lọc theo trạng thái (`true`, `false`, không truyền = tất cả)
- `sortBy` (optional, default: `createdAt`): Sắp xếp theo `createdAt` hoặc `title`
- `sortDirection` (optional, default: `desc`): Chiều sắp xếp `asc` hoặc `desc`
- `page` (optional, default: `0`): Số trang (bắt đầu từ 0)
- `size` (optional, default: `10`): Số công việc mỗi trang

**Response:**
```json
{
  "code": 200,
  "message": null,
  "data": {
    "content": [
      {
        "id": 1,
        "title": "Hoàn thành báo cáo",
        "description": "Báo cáo tháng 7",
        "isCompleted": false,
        "createdAt": "2026-07-07T10:00:00",
        "updatedAt": "2026-07-07T10:00:00"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 10
    },
    "totalElements": 1,
    "totalPages": 1,
    "last": true
  }
}
```

### 2. Lấy công việc theo ID

```http
GET /api/tasks/{id}
```

**Response:**
```json
{
  "code": 200,
  "message": null,
  "data": {
    "id": 1,
    "title": "Hoàn thành báo cáo",
    "description": "Báo cáo tháng 7",
    "isCompleted": false,
    "createdAt": "2026-07-07T10:00:00",
    "updatedAt": "2026-07-07T10:00:00"
  }
}
```

### 3. Tạo công việc mới

```http
POST /api/tasks
Content-Type: application/json

{
  "title": "Họp team",
  "description": "Họp sprint planning"
}
```

**Response (201 Created):**
```json
{
  "code": 201,
  "message": "Tạo công việc thành công",
  "data": {
    "id": 2,
    "title": "Họp team",
    "description": "Họp sprint planning",
    "isCompleted": false,
    "createdAt": "2026-07-07T11:00:00",
    "updatedAt": "2026-07-07T11:00:00"
  }
}
```

### 4. Cập nhật công việc

```http
PUT /api/tasks/{id}
Content-Type: application/json

{
  "title": "Họp team (đã cập nhật)",
  "description": "Họp sprint retrospective"
}
```

**Response:**
```json
{
  "code": 200,
  "message": "Cập nhật công việc thành công",
  "data": {
    "id": 2,
    "title": "Họp team (đã cập nhật)",
    "description": "Họp sprint retrospective",
    "isCompleted": false,
    "createdAt": "2026-07-07T11:00:00",
    "updatedAt": "2026-07-07T11:30:00"
  }
}
```

### 5. Xóa công việc

```http
DELETE /api/tasks/{id}
```

**Response:**
```json
{
  "code": 200,
  "message": "Xóa công việc thành công",
  "data": null
}
```

### 6. Toggle trạng thái hoàn thành

```http
PATCH /api/tasks/{id}/toggle
```

**Response:**
```json
{
  "code": 200,
  "message": null,
  "data": {
    "id": 1,
    "title": "Hoàn thành báo cáo",
    "description": "Báo cáo tháng 7",
    "isCompleted": true,
    "createdAt": "2026-07-07T10:00:00",
    "updatedAt": "2026-07-07T12:00:00"
  }
}
```

## Ví dụ sử dụng với cURL

### Lấy tất cả công việc

```bash
curl -X GET "http://localhost:8080/api/tasks"
```

### Tìm kiếm công việc

```bash
curl -X GET "http://localhost:8080/api/tasks?search=báo%20cáo"
```

### Lọc công việc chưa hoàn thành

```bash
curl -X GET "http://localhost:8080/api/tasks?completed=false"
```

### Tạo công việc mới

```bash
curl -X POST "http://localhost:8080/api/tasks" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Học Spring Boot\",\"description\":\"Hoàn thành tutorial\"}"
```

### Cập nhật công việc

```bash
curl -X PUT "http://localhost:8080/api/tasks/1" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Học Spring Boot nâng cao\",\"description\":\"Hoàn thành advanced tutorial\"}"
```

### Toggle trạng thái

```bash
curl -X PATCH "http://localhost:8080/api/tasks/1/toggle"
```

### Xóa công việc

```bash
curl -X DELETE "http://localhost:8080/api/tasks/1"
```

## Xử lý lỗi

Ứng dụng trả về các mã lỗi HTTP chuẩn:

- `200 OK` - Request thành công
- `201 Created` - Tạo resource mới thành công
- `400 Bad Request` - Dữ liệu không hợp lệ
- `404 Not Found` - Không tìm thấy resource
- `500 Internal Server Error` - Lỗi server

**Ví dụ Error Response:**

```json
{
  "code": 400,
  "message": "Tiêu đề không được để trống",
  "data": null
}
```

```json
{
  "code": 404,
  "message": "Không tìm thấy công việc với ID: 999",
  "data": null
}
```

## Cấu trúc dự án

```
ToDoList/
├── src/
│   ├── main/
│   │   ├── java/com/example/ToDoList/
│   │   │   ├── controller/        # REST Controllers
│   │   │   ├── dto/               # Data Transfer Objects
│   │   │   │   ├── request/       # Request DTOs
│   │   │   │   └── response/      # Response DTOs
│   │   │   ├── exception/         # Custom Exceptions & Handler
│   │   │   ├── mapper/            # Entity-DTO Mappers
│   │   │   ├── model/             # JPA Entities
│   │   │   ├── repository/        # JPA Repositories
│   │   │   ├── service/           # Business Logic
│   │   │   │   └── imp/           # Service Implementations
│   │   │   └── ToDoListApplication.java
│   │   └── resources/
│   │       └── application.yml    # Application Configuration
│   └── test/                      # Test Files
├── docker-compose.yml             # Docker Compose Configuration
├── pom.xml                        # Maven Dependencies
└── README.md                      # This file
```

## Kiến trúc ứng dụng

Ứng dụng tuân theo mô hình **Layered Architecture**:

```
┌─────────────────────────────┐
│   Controller Layer          │  <- REST API Endpoints
├─────────────────────────────┤
│   Service Layer             │  <- Business Logic
├─────────────────────────────┤
│   Repository Layer          │  <- Data Access (JPA)
├─────────────────────────────┤
│   Database (PostgreSQL)     │  <- Persistent Storage
└─────────────────────────────┘
```

**Các tính năng kỹ thuật:**

- **Soft Delete**: Công việc bị xóa không bị xóa vĩnh viễn khỏi database, chỉ đánh dấu `deleted_at`
- **Pagination**: Hỗ trợ phân trang với Spring Data Pageable
- **Sorting**: Sắp xếp theo thời gian tạo hoặc tiêu đề
- **Search**: Tìm kiếm case-insensitive trong title và description
- **Validation**: Bean Validation với @NotBlank, @Size
- **Exception Handling**: Global exception handler với @RestControllerAdvice

## Dừng ứng dụng

### Dừng Spring Boot application

Nhấn `Ctrl + C` trong terminal đang chạy ứng dụng.

### Dừng PostgreSQL container

```bash
docker-compose down
```

Để xóa cả volumes (dữ liệu database):

```bash
docker-compose down -v
```

## Troubleshooting

### Lỗi: "Port 5432 already in use"

PostgreSQL đang chạy trên máy. Giải pháp:
1. Dừng PostgreSQL service đang chạy
2. Hoặc thay đổi port trong `docker-compose.yml` và `application.yml`

### Lỗi: "Cannot connect to database"

Kiểm tra:
1. PostgreSQL container đã chạy: `docker ps`
2. Thông tin kết nối trong `application.yml` đúng với `docker-compose.yml`

### Lỗi compile: "Lombok not working"

Đảm bảo IDE đã cài plugin Lombok và enable annotation processing.

## Tài liệu tham khảo

- [Spring Boot Documentation](https://docs.spring.io/spring-boot/index.html)
- [Spring Data JPA](https://docs.spring.io/spring-data/jpa/reference/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## Tác giả

[Tên của bạn]

## License

[License Type]
