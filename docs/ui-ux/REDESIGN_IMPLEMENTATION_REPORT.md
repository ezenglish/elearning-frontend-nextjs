# Báo cáo thực hiện thiết kế lại

Các thay đổi chưa được commit. Không sửa backend, API, cơ sở dữ liệu, xác thực, phân quyền; không thêm thư viện.

## Đã làm

- **Nền tảng:** một dải màu thương hiệu, viết lại các primitive trong `components/ui`, trạng thái focus/lỗi/tắt thống nhất, chữ Inter có bộ ký tự tiếng Việt.
- **Công khai và đăng nhập:** hero có câu hỏi TOEIC Part 5 trả lời được ngay, gộp hai bảng giá, menu điện thoại, form dùng chung một kiểu nút và ô nhập.
- **Học viên:** trang luyện đề nằm trong dashboard, phòng thi và xem lại bài xếp dọc trên điện thoại, 8 trang flashcard Việt hóa, bài tập có header không bị che và lối quay về.
- **Giảng viên:** nút, ô nhập, modal và trạng thái thống nhất; lịch dễ đọc trên điện thoại; tab có vai trò ARIA.
- **Quản trị:** vai trò và trạng thái tiếng Việt, cùng kiểu số liệu với các dashboard khác.

## Thay đổi hành vi cần biết

| Thay đổi | Lý do |
|---|---|
| Phòng thi hỏi xác nhận khi nộp mà còn câu trống | Tránh nộp nhầm. Hết giờ vẫn tự nộp như cũ |
| Lịch không còn hiện "Vào lớp" ở buổi đã xong hoặc đã hủy | Code cũ chỉ so chữ hoa, trong khi trang lịch chuyển trạng thái sang chữ thường |
| Navbar ẩn trong `/homework/[id]` | Navbar che đồng hồ và nút nộp bài |
| Bỏ số liệu giả ở flashcard và bộ thẻ (75%, "12,450", "892", biểu đồ tuần) | Người dùng dễ tưởng là thật |
| Bỏ nút không có chức năng: "Study Preview", đánh dấu câu trong phòng thi, một số nút ở trang chủ | Bấm vào không có gì xảy ra |
| Bỏ nội dung về AI và chip "98%" ở trang chủ | Không tìm thấy tính năng tương ứng trong frontend |
| Xóa `components/ToeicCourses.tsx` | Nội dung đã gộp vào `Pricing.tsx`; lấy lại được từ git |

## Component mới

`BrandLogo`, `SampleQuestion`, `dashboard/StatusBadge`, `dashboard/ErrorState`, `constants/contact.ts`.

## Quyết định thiết kế

- Công cụ ui-ux-pro-max gợi ý màu teal và phong cách đất sét. Không dùng vì trái với nhận diện EasyEnglish; chỉ áp dụng phần quy tắc tiếp cận và tương tác.
- Theo frontend-design: bỏ nhãn viết hoa phía trên tiêu đề, gradient trang trí và mũi tên trong chữ nút.
- Đổi màu bằng cách ánh xạ dải màu, tránh sửa hàng trăm chỗ bằng tay.

## Giới hạn

- Thông tin quảng cáo trên trang chủ chưa được kiểm chứng, xem `UI_UX_QA_REPORT.md`.
- Component cũ không được import đã giữ lại: `CourseList`, `Immersive`, `teacher/TeacherSidebar`, `auth/AuthLayout`, cây `ClassScheduleView`, `exam-test/MockExamLayout`, `ExamTopBar`, `ReviewAnswer`, cây `practice/ExamSession`, `homework/FinishDialog`. Một số file trong đó chỉ được đổi màu và chữ, chưa kiểm tra trên màn hình.

## Route bị ảnh hưởng

Tất cả route trong ứng dụng, vì màu và primitive là dùng chung. Danh sách đã mở để kiểm tra nằm trong báo cáo QA.

## File đã thay đổi

- `app/change-password/page.tsx` (sửa)
- `app/dashboard/[...slug]/page.tsx` (sửa)
- `app/dashboard/admin/notifications/page.tsx` (sửa)
- `app/dashboard/admin/page.tsx` (sửa)
- `app/dashboard/student/flashcards/[setId]/learn/page.tsx` (sửa)
- `app/dashboard/student/flashcards/[setId]/match/page.tsx` (sửa)
- `app/dashboard/student/flashcards/[setId]/page.tsx` (sửa)
- `app/dashboard/student/flashcards/[setId]/progress/page.tsx` (sửa)
- `app/dashboard/student/flashcards/[setId]/study/page.tsx` (sửa)
- `app/dashboard/student/flashcards/[setId]/test/page.tsx` (sửa)
- `app/dashboard/student/flashcards/[setId]/write/page.tsx` (sửa)
- `app/dashboard/student/flashcards/page.tsx` (sửa)
- `app/dashboard/student/my-courses/[classId]/page.tsx` (sửa)
- `app/dashboard/student/my-courses/page.tsx` (sửa)
- `app/dashboard/student/page.tsx` (sửa)
- `app/dashboard/student/practice-tests/[bookId]/[testId]/mock/MockTestClient.tsx` (sửa)
- `app/dashboard/student/practice-tests/[bookId]/[testId]/mock/page.tsx` (sửa)
- `app/dashboard/student/practice-tests/[bookId]/[testId]/practice/page.tsx` (sửa)
- `app/dashboard/student/practice-tests/[bookId]/[testId]/result/[attemptId]/page.tsx` (sửa)
- `app/dashboard/student/practice-tests/[bookId]/[testId]/review/[attemptId]/page.tsx` (sửa)
- `app/dashboard/student/practice-tests/[bookId]/page.tsx` (sửa)
- `app/dashboard/student/practice-tests/page.tsx` (sửa)
- `app/dashboard/student/schedule/session/[sessionId]/page.tsx` (sửa)
- `app/dashboard/teacher/classes/[classId]/page.tsx` (sửa)
- `app/dashboard/teacher/classes/page.tsx` (sửa)
- `app/dashboard/teacher/courses/page.tsx` (sửa)
- `app/dashboard/teacher/exam-management/assignments/[id]/page.tsx` (sửa)
- `app/dashboard/teacher/exam-management/assignments/page.tsx` (sửa)
- `app/dashboard/teacher/exam-management/books/[id]/page.tsx` (sửa)
- `app/dashboard/teacher/exam-management/books/page.tsx` (sửa)
- `app/dashboard/teacher/exam-management/layout.tsx` (sửa)
- `app/dashboard/teacher/exam-management/page.tsx` (sửa)
- `app/dashboard/teacher/exam-management/statistics/page.tsx` (sửa)
- `app/dashboard/teacher/page.tsx` (sửa)
- `app/dashboard/teacher/schedule/page.tsx` (sửa)
- `app/dashboard/teacher/students/page.tsx` (sửa)
- `app/dashboard/teacher/study-sets/[setId]/page.tsx` (sửa)
- `app/dashboard/teacher/study-sets/create/page.tsx` (sửa)
- `app/dashboard/teacher/study-sets/page.tsx` (sửa)
- `app/forgot-password/page.tsx` (sửa)
- `app/globals.css` (sửa)
- `app/homework/[id]/page.tsx` (sửa)
- `app/layout.tsx` (sửa)
- `app/login/page.tsx` (sửa)
- `app/page.tsx` (sửa)
- `app/profile/page.tsx` (sửa)
- `app/register/page.tsx` (sửa)
- `app/reset-password/page.tsx` (sửa)
- `components/CTA.tsx` (sửa)
- `components/Courses.tsx` (sửa)
- `components/FAQ.tsx` (sửa)
- `components/Features.tsx` (sửa)
- `components/Footer.tsx` (sửa)
- `components/Hero.tsx` (sửa)
- `components/LearningExperience.tsx` (sửa)
- `components/Navbar.tsx` (sửa)
- `components/Pricing.tsx` (sửa)
- `components/SocialProof.tsx` (sửa)
- `components/Testimonials.tsx` (sửa)
- `components/ToeicCourses.tsx` (xóa)
- `components/auth/AuthCentered.tsx` (sửa)
- `components/auth/AuthInput.tsx` (sửa)
- `components/dashboard/DataState.tsx` (sửa)
- `components/dashboard/Header.tsx` (sửa)
- `components/dashboard/Layout.tsx` (sửa)
- `components/dashboard/Sidebar.tsx` (sửa)
- `components/dashboard/StatCard.tsx` (sửa)
- `components/exam-test/ExamTopBar.tsx` (sửa)
- `components/exam-test/MockExamLayout.tsx` (sửa)
- `components/exam-test/QuestionNavigatorDrawer.tsx` (sửa)
- `components/exam-test/ReviewAnswer.tsx` (sửa)
- `components/exam-test/TestHeader.tsx` (sửa)
- `components/homework/AnswerOption.tsx` (sửa)
- `components/homework/ExamHeader.tsx` (sửa)
- `components/homework/ExamQuestionContent.tsx` (sửa)
- `components/homework/ExamResultPanel.tsx` (sửa)
- `components/homework/ExamSidebar.tsx` (sửa)
- `components/homework/FinishDialog.tsx` (sửa)
- `components/navbar/UserDropdown.tsx` (sửa)
- `components/notifications/NotificationBell.tsx` (sửa)
- `components/practice/CollapsibleBookCard.tsx` (sửa)
- `components/practice/TestModeModal.tsx` (sửa)
- `components/profile/ChangePassword.tsx` (sửa)
- `components/profile/ProfileForm.tsx` (sửa)
- `components/profile/ProfileSummary.tsx` (sửa)
- `components/schedule/CalendarEvent.tsx` (sửa)
- `components/schedule/CalendarToolbar.tsx` (sửa)
- `components/schedule/ClassScheduleView.tsx` (sửa)
- `components/schedule/ClassSummary.tsx` (sửa)
- `components/schedule/LessonCard.tsx` (sửa)
- `components/schedule/LessonDrawer.tsx` (sửa)
- `components/schedule/RoadmapView.tsx` (sửa)
- `components/schedule/ScheduleDrawer.tsx` (sửa)
- `components/schedule/ScheduleTable.tsx` (sửa)
- `components/schedule/TeacherCalendar.tsx` (sửa)
- `components/schedule/WeeklySchedule.tsx` (sửa)
- `components/teacher/AddStudentModal.tsx` (sửa)
- `components/teacher/AnswerSelector.tsx` (sửa)
- `components/teacher/AssignmentManagementView.tsx` (sửa)
- `components/teacher/AttendanceModal.tsx` (sửa)
- `components/teacher/CancelSessionModal.tsx` (sửa)
- `components/teacher/ClassSessionsView.tsx` (sửa)
- `components/teacher/ConversionTableDialog.tsx` (sửa)
- `components/teacher/CourseCreateForm.tsx` (sửa)
- `components/teacher/CourseSessionsView.tsx` (sửa)
- `components/teacher/CreateClassModal.tsx` (sửa)
- `components/teacher/EditBookDialog.tsx` (sửa)
- `components/teacher/EditSessionModal.tsx` (sửa)
- `components/teacher/ExtraSessionModal.tsx` (sửa)
- `components/teacher/GenerateScheduleModal.tsx` (sửa)
- `components/teacher/HomeworkBuilder.tsx` (sửa)
- `components/teacher/PreviewPanel.tsx` (sửa)
- `components/teacher/QuestionEditor.tsx` (sửa)
- `components/teacher/RescheduleModal.tsx` (sửa)
- `components/teacher/SessionAssignmentsPanel.tsx` (sửa)
- `components/teacher/SessionCreateForm.tsx` (sửa)
- `components/teacher/SessionEditModal.tsx` (sửa)
- `components/teacher/SessionMaterialsPanel.tsx` (sửa)
- `components/teacher/ShiftSessionsModal.tsx` (sửa)
- `components/teacher/SortableSessionList.tsx` (sửa)
- `components/teacher/TeacherCourseList.tsx` (sửa)
- `components/teacher/assignment/AssignmentFormModal.tsx` (sửa)
- `components/teacher/assignment/CollapsibleSection.tsx` (sửa)
- `components/teacher/assignment/OptionsPanel.tsx` (sửa)
- `components/teacher/assignment/PartsPanel.tsx` (sửa)
- `components/teacher/assignment/QuestionGroupsPanel.tsx` (sửa)
- `components/teacher/assignment/QuestionsPanel.tsx` (sửa)
- `components/teacher/assignment/shared.ts` (sửa)
- `components/teacher/flashcard/DuplicateStudySetModal.tsx` (sửa)
- `components/teacher/flashcard/FlashcardFormModal.tsx` (sửa)
- `components/teacher/flashcard/ImportExcelModal.tsx` (sửa)
- `components/teacher/flashcard/SortableFlashcardItem.tsx` (sửa)
- `components/teacher/flashcard/StudySetCard.tsx` (sửa)
- `components/teacher/session-display.ts` (sửa)
- `components/ui/FullscreenModal.tsx` (sửa)
- `components/ui/badge.tsx` (sửa)
- `components/ui/button.tsx` (sửa)
- `components/ui/card.tsx` (sửa)
- `components/ui/confirm-dialog.tsx` (sửa)
- `components/ui/dialog.tsx` (sửa)
- `components/ui/input.tsx` (sửa)
- `components/ui/progress.tsx` (sửa)
- `components/ui/select.tsx` (sửa)
- `components/ui/sidebar.tsx` (sửa)
- `components/ui/skeleton.tsx` (sửa)
- `components/ui/switch.tsx` (sửa)
- `components/ui/table.tsx` (sửa)
- `components/ui/tabs.tsx` (sửa)
- `components/ui/textarea.tsx` (sửa)
- `components/ui/toast.tsx` (sửa)
- `constants/dashboard-nav.tsx` (sửa)
- `components/BrandLogo.tsx` (mới)
- `components/SampleQuestion.tsx` (mới)
- `components/dashboard/ErrorState.tsx` (mới)
- `components/dashboard/StatusBadge.tsx` (mới)
- `constants/contact.ts` (mới)
