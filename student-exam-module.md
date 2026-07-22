# Student TOEIC Exam Module

## Mục tiêu

Cho phép học viên:

- Chọn bộ đề
- Làm bài
- Review
- Retry Wrong
- Bookmark
- Note
- Vocabulary
- History

---

# Menu

```
Practice
│
├── Exam Books
├── History
├── Bookmarks
└── Wrong Questions
```

---

# 1. Exam Books

API

```
GET /exam-books
```

Hiển thị

```
ETS 2024

ETS 2025

Economy

Hacker TOEIC
```

Click

↓

Danh sách Test.

---

# 2. Test List

API

```
GET /exam-books/{bookId}/tests
```

Hiển thị

```
Test 1

Test 2

Test 3
```

Mỗi Test

Hiển thị

- Duration
- Total Questions
- Best Score
- Last Score

Click

↓

Màn hình chọn chế độ.

---

# 3. Chọn chế độ

Có 3 nút

```
Exam

Practice

Retry Wrong
```

Exam

↓

```
POST /exam-attempts
```

Mode

```
exam
```

Practice

↓

```
POST /exam-attempts
```

Mode

```
practice
```

Retry Wrong

↓

```
POST /exam-tests/{id}/retry
```

---

# 4. Làm bài

API

```
GET /exam-tests/{id}
```

```
GET /exam-tests/{id}/questions
```

Hiển thị

- Question
- Audio
- Image
- Answers

Sidebar

```
1

2

3

...

200
```

Có

- Next
- Previous
- Mark Review

Auto Save

```
PATCH /exam-attempts/{id}/answer
```

Mỗi lần chọn đáp án sẽ lưu.

---

# 5. Submit

```
POST /exam-attempts/{id}/submit
```

Sau khi nộp

↓

Review.

---

# 6. Review

```
GET /exam-attempts/{id}/review
```

Hiển thị

- Điểm
- Listening
- Reading
- Correct
- Wrong
- Time

Mỗi câu

Hiển thị

- User Answer
- Correct Answer
- Explanation
- Translation

Có

Bookmark

Note

---

# 7. Retry Wrong

```
GET /exam-tests/{id}/wrong-questions
```

Hiển thị danh sách câu sai.

Có nút

```
Start Retry
```

↓

```
POST /exam-tests/{id}/retry
```

---

# 8. Notes

## Theo đề

```
GET /exam-tests/{id}/note
```

```
PUT /exam-tests/{id}/note
```

---

## Theo câu

```
GET /questions/{id}/note
```

```
PUT /questions/{id}/note
```

---

# 9. Bookmark

Bookmark

```
POST /questions/{id}/bookmark
```

Unbookmark

```
DELETE /questions/{id}/bookmark
```

Danh sách

```
GET /users/me/bookmarks
```

---

# 10. Vocabulary

```
GET /exam-tests/{id}/vocabulary
```

Hiển thị

- Word
- IPA
- Meaning
- Example
- Audio

Có nút

```
Add to Flashcards
```

---

# 11. History

## Theo đề

```
GET /exam-tests/{id}/history
```

Hiển thị

- Score
- Time
- Correct
- Wrong
- Date
- Mode

Click

↓

Review.

---

## Toàn bộ

```
GET /users/me/exam-history
```

Hiển thị tất cả lịch sử.

---

# Flow

```
Student

↓

Exam Books

↓

Test List

↓

Select Mode

↓

Exam / Practice / Retry

↓

Doing Test

↓

Submit

↓

Review

↓

Vocabulary

↓

Bookmark

↓

History

↓

Retry Wrong
```