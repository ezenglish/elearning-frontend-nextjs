# Teacher Exam Management

## Mục tiêu

Cho phép giáo viên quản lý toàn bộ ngân hàng đề TOEIC.

Module này hoàn toàn độc lập với Course và Session.

---

# Menu

```
Exam Management
│
├── Exam Assignments
├── Exam Books
└── Statistics
```

---

# 1. Exam Assignments

Đây là nơi quản lý nội dung của từng bài thi.

Ví dụ

```
ETS 2024 Test 1

ETS 2024 Test 2

ETS 2025 Test 1
```

---

## Danh sách

API

```
GET /teacher/exam-assignments
```

Hiển thị

- Title
- Description
- Duration
- Total Questions
- Created Date

Actions

- View
- Edit
- Delete
- Export

Có nút

```
Create Assignment
```

---

## Tạo Assignment

API

```
POST /teacher/exam-assignments
```

Form

```
Title

Description

Duration Minutes
```

---

## Chi tiết Assignment

API

```
GET /teacher/exam-assignments/{id}
```

Hiển thị

- Thông tin Assignment
- Danh sách Question
- Tổng số câu
- Tổng số Part

---

## Update

```
PUT /teacher/exam-assignments/{id}
```

---

## Delete

```
DELETE /teacher/exam-assignments/{id}
```

Nếu Assignment đã được sử dụng thì backend sẽ soft delete.

---

## Import

API

```
POST /teacher/exam-assignments/import
```

Upload

- Excel
- CSV

Import

- Question
- Answers
- Explanation
- Images
- Audio

---

## Export

```
GET /teacher/exam-assignments/{id}/export
```

Format

- Excel
- CSV
- JSON

---

# 2. Exam Books

Ví dụ

```
ETS 2024

ETS 2025

Economy

Hacker TOEIC
```

---

## Danh sách

```
GET /teacher/exam-books
```

Hiển thị

- Thumbnail
- Title
- Publisher
- Year
- Total Tests
- Published

Actions

- View
- Edit
- Delete
- Publish

---

## Create

```
POST /teacher/exam-books
```

Form

- Title
- Publisher
- Year
- Description
- Thumbnail

---

## Detail

```
GET /teacher/exam-books/{id}
```

Hiển thị

Danh sách Test.

---

## Update

```
PUT /teacher/exam-books/{id}
```

---

## Delete

```
DELETE /teacher/exam-books/{id}
```

---

## Publish

```
PATCH /teacher/exam-books/{id}/publish
```

Switch

```
Published

Yes / No
```

---

# 3. Exam Tests

Ví dụ

```
ETS 2024

↓

Test 1

↓

Assignment ETS2024-Test1
```

---

## Danh sách

```
GET /teacher/exam-books/{bookId}/tests
```

Hiển thị

- Test No
- Title
- Assignment
- Duration

---

## Create

```
POST /teacher/exam-tests
```

Form

- Book
- Assignment
- Test Number
- Title
- Duration

Assignment chọn bằng dropdown.

---

## Detail

```
GET /teacher/exam-tests/{id}
```

---

## Update

```
PUT /teacher/exam-tests/{id}
```

---

## Delete

```
DELETE /teacher/exam-tests/{id}
```

---

## Change Assignment

```
PATCH /teacher/exam-tests/{id}/assignment
```

---

## Reorder

Cho phép kéo thả thứ tự Test.

```
PATCH /teacher/exam-books/{id}/reorder
```

---

# 4. Statistics

## Book Statistics

```
GET /teacher/exam-books/{id}/statistics
```

Hiển thị

- Total Attempts
- Students
- Average Score
- Highest Score

---

## Test Statistics

```
GET /teacher/exam-tests/{id}/statistics
```

Hiển thị

- Average
- Highest
- Lowest
- Pass Rate

---

## Part Statistics

```
GET /teacher/exam-tests/{id}/parts
```

Hiển thị

- Listening Accuracy
- Reading Accuracy

---

## Attempts

```
GET /teacher/exam-tests/{id}/attempts
```

Danh sách

- Student
- Score
- Correct
- Time
- Mode

Click

↓

```
GET /teacher/exam-attempts/{id}
```

Hiển thị toàn bộ bài làm.

---

## Question Statistics

```
GET /teacher/questions/{id}/statistics
```

Hiển thị

- Correct Rate
- Wrong Rate
- Total Attempts

---

# Flow

```
Teacher

↓

Create Assignment

↓

Import Questions

↓

Create Exam Book

↓

Create Test

↓

Select Assignment

↓

Publish

↓

Students làm bài

↓

Teacher xem Statistics
```