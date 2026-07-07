# Ví dụ sử dụng API - Todo List

Tài liệu này cung cấp các ví dụ chi tiết về cách sử dụng API của ứng dụng Todo List.

## Base URL

```
http://localhost:8080
```

## 1. Lấy danh sách công việc (GET /api/tasks)

### 1.1. Lấy tất cả công việc (trang đầu tiên)

**Request:**
```http
GET http://localhost:8080/api/tasks
```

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
      },
      {
        "id": 2,
        "title": "Họp team",
        "description": "Họp sprint planning",
        "isCompleted": true,
        "createdAt": "2026-07-07T09:00:00",
        "updatedAt": "2026-07-07T10:30:00"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 10,
      "sort": {
        "sorted": true,
        "empty": false,
        "unsorted": false
      },
      "offset": 0,
      "paged": true,
      "unpaged": false
    },
    "totalElements": 2,
    "totalPages": 1,
    "last": true,
    "size": 10,
    "number": 0,
    "sort": {
      "sorted": true,
      "empty": false,
      "unsorted": false
    },
    "numberOfElements": 2,
    "first": true,
    "empty": false
  }
}
```

### 1.2. Tìm kiếm công việc theo từ khóa

**Request:**
```http
GET http://localhost:8080/api/tasks?search=báo cáo
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?search=b%C3%A1o%20c%C3%A1o"
```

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
    "totalElements": 1,
    "totalPages": 1
  }
}
```

### 1.3. Lọc công việc chưa hoàn thành

**Request:**
```http
GET http://localhost:8080/api/tasks?completed=false
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?completed=false"
```

### 1.4. Lọc công việc đã hoàn thành

**Request:**
```http
GET http://localhost:8080/api/tasks?completed=true
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?completed=true"
```

### 1.5. Tìm kiếm và lọc kết hợp

**Request:**
```http
GET http://localhost:8080/api/tasks?search=họp&completed=true
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?search=h%E1%BB%8Dp&completed=true"
```

### 1.6. Sắp xếp theo tiêu đề (A-Z)

**Request:**
```http
GET http://localhost:8080/api/tasks?sortBy=title&sortDirection=asc
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?sortBy=title&sortDirection=asc"
```

### 1.7. Sắp xếp theo thời gian tạo (mới nhất)

**Request:**
```http
GET http://localhost:8080/api/tasks?sortBy=createdAt&sortDirection=desc
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?sortBy=createdAt&sortDirection=desc"
```

### 1.8. Phân trang (trang 2, mỗi trang 5 items)

**Request:**
```http
GET http://localhost:8080/api/tasks?page=1&size=5
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?page=1&size=5"
```

### 1.9. Tìm kiếm + Lọc + Sắp xếp + Phân trang

**Request:**
```http
GET http://localhost:8080/api/tasks?search=meeting&completed=false&sortBy=createdAt&sortDirection=desc&page=0&size=10
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks?search=meeting&completed=false&sortBy=createdAt&sortDirection=desc&page=0&size=10"
```

## 2. Lấy công việc theo ID (GET /api/tasks/{id})

### 2.1. Lấy công việc với ID hợp lệ

**Request:**
```http
GET http://localhost:8080/api/tasks/1
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks/1"
```

**Response (200 OK):**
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

### 2.2. Lấy công việc với ID không tồn tại

**Request:**
```http
GET http://localhost:8080/api/tasks/999
```

**cURL:**
```bash
curl -X GET "http://localhost:8080/api/tasks/999"
```

**Response (404 Not Found):**
```json
{
  "code": 404,
  "message": "Không tìm thấy công việc với ID: 999",
  "data": null
}
```

## 3. Tạo công việc mới (POST /api/tasks)

### 3.1. Tạo công việc với đầy đủ thông tin

**Request:**
```http
POST http://localhost:8080/api/tasks
Content-Type: application/json

{
  "title": "Viết documentation",
  "description": "Viết tài liệu hướng dẫn sử dụng API"
}
```

**cURL:**
```bash
curl -X POST "http://localhost:8080/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Viết documentation",
    "description": "Viết tài liệu hướng dẫn sử dụng API"
  }'
```

**Response (201 Created):**
```json
{
  "code": 201,
  "message": "Tạo công việc thành công",
  "data": {
    "id": 3,
    "title": "Viết documentation",
    "description": "Viết tài liệu hướng dẫn sử dụng API",
    "isCompleted": false,
    "createdAt": "2026-07-07T11:00:00",
    "updatedAt": "2026-07-07T11:00:00"
  }
}
```

### 3.2. Tạo công việc không có mô tả

**Request:**
```http
POST http://localhost:8080/api/tasks
Content-Type: application/json

{
  "title": "Code review"
}
```

**cURL:**
```bash
curl -X POST "http://localhost:8080/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Code review"
  }'
```

**Response (201 Created):**
```json
{
  "code": 201,
  "message": "Tạo công việc thành công",
  "data": {
    "id": 4,
    "title": "Code review",
    "description": null,
    "isCompleted": false,
    "createdAt": "2026-07-07T11:05:00",
    "updatedAt": "2026-07-07T11:05:00"
  }
}
```

### 3.3. Tạo công việc với tiêu đề rỗng (lỗi validation)

**Request:**
```http
POST http://localhost:8080/api/tasks
Content-Type: application/json

{
  "title": "",
  "description": "Mô tả công việc"
}
```

**cURL:**
```bash
curl -X POST "http://localhost:8080/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "",
    "description": "Mô tả công việc"
  }'
```

**Response (400 Bad Request):**
```json
{
  "code": 400,
  "message": "Tiêu đề không được để trống",
  "data": null
}
```

### 3.4. Tạo công việc với tiêu đề quá dài (lỗi validation)

**Request:**
```http
POST http://localhost:8080/api/tasks
Content-Type: application/json

{
  "title": "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua Ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur",
  "description": "Tiêu đề quá dài"
}
```

**Response (400 Bad Request):**
```json
{
  "code": 400,
  "message": "Tiêu đề không được vượt quá 255 ký tự",
  "data": null
}
```

## 4. Cập nhật công việc (PUT /api/tasks/{id})

### 4.1. Cập nhật công việc thành công

**Request:**
```http
PUT http://localhost:8080/api/tasks/1
Content-Type: application/json

{
  "title": "Hoàn thành báo cáo (đã cập nhật)",
  "description": "Báo cáo tháng 7 - Bản sửa đổi lần 2"
}
```

**cURL:**
```bash
curl -X PUT "http://localhost:8080/api/tasks/1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Hoàn thành báo cáo (đã cập nhật)",
    "description": "Báo cáo tháng 7 - Bản sửa đổi lần 2"
  }'
```

**Response (200 OK):**
```json
{
  "code": 200,
  "message": "Cập nhật công việc thành công",
  "data": {
    "id": 1,
    "title": "Hoàn thành báo cáo (đã cập nhật)",
    "description": "Báo cáo tháng 7 - Bản sửa đổi lần 2",
    "isCompleted": false,
    "createdAt": "2026-07-07T10:00:00",
    "updatedAt": "2026-07-07T12:00:00"
  }
}
```

### 4.2. Cập nhật công việc không tồn tại

**Request:**
```http
PUT http://localhost:8080/api/tasks/999
Content-Type: application/json

{
  "title": "Tiêu đề mới",
  "description": "Mô tả mới"
}
```

**Response (404 Not Found):**
```json
{
  "code": 404,
  "message": "Không tìm thấy công việc với ID: 999",
  "data": null
}
```

### 4.3. Cập nhật với dữ liệu không hợp lệ

**Request:**
```http
PUT http://localhost:8080/api/tasks/1
Content-Type: application/json

{
  "title": "",
  "description": "Tiêu đề rỗng"
}
```

**Response (400 Bad Request):**
```json
{
  "code": 400,
  "message": "Tiêu đề không được để trống",
  "data": null
}
```

## 5. Toggle trạng thái hoàn thành (PATCH /api/tasks/{id}/toggle)

### 5.1. Đánh dấu công việc hoàn thành

**Request:**
```http
PATCH http://localhost:8080/api/tasks/1/toggle
```

**cURL:**
```bash
curl -X PATCH "http://localhost:8080/api/tasks/1/toggle"
```

**Response (200 OK):**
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
    "updatedAt": "2026-07-07T12:30:00"
  }
}
```

### 5.2. Bỏ đánh dấu hoàn thành (toggle lại)

**Request:**
```http
PATCH http://localhost:8080/api/tasks/1/toggle
```

**cURL:**
```bash
curl -X PATCH "http://localhost:8080/api/tasks/1/toggle"
```

**Response (200 OK):**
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
    "updatedAt": "2026-07-07T12:35:00"
  }
}
```

### 5.3. Toggle công việc không tồn tại

**Request:**
```http
PATCH http://localhost:8080/api/tasks/999/toggle
```

**Response (404 Not Found):**
```json
{
  "code": 404,
  "message": "Không tìm thấy công việc với ID: 999",
  "data": null
}
```

## 6. Xóa công việc (DELETE /api/tasks/{id})

### 6.1. Xóa công việc thành công

**Request:**
```http
DELETE http://localhost:8080/api/tasks/1
```

**cURL:**
```bash
curl -X DELETE "http://localhost:8080/api/tasks/1"
```

**Response (200 OK):**
```json
{
  "code": 200,
  "message": "Xóa công việc thành công",
  "data": null
}
```

### 6.2. Xóa công việc không tồn tại

**Request:**
```http
DELETE http://localhost:8080/api/tasks/999
```

**Response (404 Not Found):**
```json
{
  "code": 404,
  "message": "Không tìm thấy công việc với ID: 999",
  "data": null
}
```

### 6.3. Xóa công việc đã bị xóa trước đó (soft delete)

**Request:**
```http
DELETE http://localhost:8080/api/tasks/1
```

**Response (404 Not Found):**
```json
{
  "code": 404,
  "message": "Không tìm thấy công việc với ID: 1",
  "data": null
}
```

*Lưu ý: Ứng dụng sử dụng soft delete, công việc đã xóa không thể xóa lại hoặc truy cập được.*

## 7. Quy trình làm việc tiêu biểu

### Scenario 1: Tạo và hoàn thành công việc

```bash
# 1. Tạo công việc mới
curl -X POST "http://localhost:8080/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{"title": "Đọc tài liệu Spring Boot", "description": "Chương 1-5"}'

# Response: {"code":201, "data":{"id":1, "isCompleted":false, ...}}

# 2. Đánh dấu hoàn thành
curl -X PATCH "http://localhost:8080/api/tasks/1/toggle"

# Response: {"code":200, "data":{"id":1, "isCompleted":true, ...}}

# 3. Xem danh sách công việc đã hoàn thành
curl -X GET "http://localhost:8080/api/tasks?completed=true"
```

### Scenario 2: Tìm kiếm và cập nhật công việc

```bash
# 1. Tìm kiếm công việc
curl -X GET "http://localhost:8080/api/tasks?search=Spring"

# 2. Lấy chi tiết công việc
curl -X GET "http://localhost:8080/api/tasks/1"

# 3. Cập nhật công việc
curl -X PUT "http://localhost:8080/api/tasks/1" \
  -H "Content-Type: application/json" \
  -d '{"title": "Đọc tài liệu Spring Boot (cập nhật)", "description": "Chương 1-10"}'
```

### Scenario 3: Lọc và sắp xếp

```bash
# 1. Xem công việc chưa hoàn thành, sắp xếp theo thời gian mới nhất
curl -X GET "http://localhost:8080/api/tasks?completed=false&sortBy=createdAt&sortDirection=desc"

# 2. Xem công việc đã hoàn thành, sắp xếp theo tiêu đề A-Z
curl -X GET "http://localhost:8080/api/tasks?completed=true&sortBy=title&sortDirection=asc"
```

## 8. Testing với Postman

### Import vào Postman

Tạo file `postman_collection.json` với nội dung sau, sau đó import vào Postman:

```json
{
  "info": {
    "name": "Todo List API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get All Tasks",
      "request": {
        "method": "GET",
        "url": "http://localhost:8080/api/tasks"
      }
    },
    {
      "name": "Search Tasks",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:8080/api/tasks?search=báo cáo",
          "query": [
            {"key": "search", "value": "báo cáo"}
          ]
        }
      }
    },
    {
      "name": "Create Task",
      "request": {
        "method": "POST",
        "url": "http://localhost:8080/api/tasks",
        "header": [
          {"key": "Content-Type", "value": "application/json"}
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"title\": \"New Task\",\n  \"description\": \"Task description\"\n}"
        }
      }
    },
    {
      "name": "Toggle Completion",
      "request": {
        "method": "PATCH",
        "url": "http://localhost:8080/api/tasks/1/toggle"
      }
    },
    {
      "name": "Delete Task",
      "request": {
        "method": "DELETE",
        "url": "http://localhost:8080/api/tasks/1"
      }
    }
  ]
}
```

## Tổng kết

- API sử dụng JSON cho request và response
- Tất cả endpoints đều trả về format `BaseResponse<T>`
- Hỗ trợ đầy đủ tìm kiếm, lọc, sắp xếp và phân trang
- Validation dữ liệu đầu vào
- Soft delete cho công việc đã xóa
- HTTP status codes chuẩn REST
