# Graph Report - elearning-frontend  (2026-12-06)

## Corpus Check
- 239 files · ~116,666 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .mdc 1, (none) 1, .ico 1)

## Summary
- 1713 nodes · 3653 edges · 116 communities (101 shown, 15 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d63adb4c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- PreviewPanel.tsx
- DashboardLayout
- books/[id]/page.tsx
- assignment.service.ts
- package.json
- AssignmentManagementView.tsx
- Button
- TestModeModal.tsx
- homework/[id]/page.tsx
- 1. Exam Assignments
- study-sets/[setId]/page.tsx
- app/page.tsx
- constants/schedule.ts
- getApiErrorMessage
- UI-REDESIGN-PHASE-B1-B2-IMPLEMENTATION-REPORT.md
- services/flashcard.ts
- ExamSession.tsx
- test/page.tsx
- button.tsx
- login/page.tsx
- exam-test.ts
- dropdown-menu.tsx
- practice.ts
- react
- learn/page.tsx
- write/page.tsx
- classes/[classId]/page.tsx
- SessionMaterialsPanel.tsx
- app/layout.tsx
- mock/schedule.ts
- CollapsibleBookCard.tsx
- student-exam-module.md
- teacher/page.tsx
- next
- student/schedule/page.tsx
- compilerOptions
- CourseCreateForm.tsx
- profile/page.tsx
- STUDENT_SIDEBAR_ITEMS
- ClassSessionsView.tsx
- session.type.ts
- review/[attemptId]/page.tsx
- axios.ts
- 📘 E-Learning Frontend (Next.js App Router)
- ClassSessionsView
- OptionsPanel.tsx
- CourseSessionsView.tsx
- SortableSessionList.tsx
- accordion.tsx
- axios-auth.test.mjs
- types/class.ts
- TeacherSidebar.tsx
- UI/UX Redesign - Phase A: Read-Only Audit Report
- [sessionId]/page.tsx
- assignments/[id]/page.tsx
- ProfileForm.tsx
- TeacherCalendar.tsx
- Design System Inspired by Meta (Store)
- MatchModePage
- Sidebar.tsx
- ClassScheduleView.tsx
- WeeklySchedule.tsx
- FluentPath Design System
- 8) Component Rules
- EZE UI/UX REDESIGN — PHASE A1 RECONCILIATION REPORT
- MockTestClient
- ExamTopBar.tsx
- EZE English / FluentPath Frontend Routes
- useAuthSnapshot.ts
- FlashcardStudyPage
- Header.tsx
- AssignmentFormModal.tsx
- SessionActions
- CalendarToolbarProps
- 2. Color Palette & Roles
- flashcards/[setId]/page.tsx
- ExamResultPanel.tsx
- 4. Component Stylings
- FinishDialogProps
- GenerateScheduleModal.tsx
- SortableSessionListProps
- 7) Button Design Rules
- SessionCardProps
- 5. Layout Principles
- 2) Color System
- 9) Layout Rules
- ⚙️ Cài đặt & chạy project
- 🧩 Các thành phần chính
- 11. Recommended Implementation Plan (Phase B)
- 2.2 Navigation Systems
- CreateClassModal
- RescheduleModal.tsx
- SessionActionsProps
- ShiftSessionsModal.tsx
- 3. Typography Rules
- 9. Agent Prompt Guide
- 3) Typography System
- 10. Critical Issues Summary
- 3. Role Analysis
- 6. Authentication & Authorization
- EntityModalProps
- SessionCreateFormProps
- SessionEditModalProps
- 12) Writing Style
- 13) Do / Don't
- 1) Brand Identity
- 6) Shadow / Depth System
- 4. Design System Analysis
- 5. Navigation Inconsistencies
- 8. Accessibility (WCAG) Assessment
- 9. Performance Considerations
- AGENTS.md
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `react` - 123 edges
2. `next` - 74 edges
3. `DashboardLayout()` - 62 edges
4. `Button` - 59 edges
5. `BookDetailPage()` - 28 edges
6. `ExamStatisticsPage()` - 27 edges
7. `ClassSessionsView()` - 26 edges
8. `lucide-react` - 26 edges
9. `AssignmentDetailPage()` - 23 edges
10. `TestModeModal()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `7. Shared Sidebar Architecture Recommendation` --references--> `DashboardLayout()`  [INFERRED]
  roadmap/reports/UI-REDESIGN-PHASE-A1-RECONCILIATION-REPORT.md → components/dashboard/Layout.tsx
- `5.1 Sidebar Divergence` --references--> `TeacherSidebar()`  [INFERRED]
  roadmap/reports/UI-REDESIGN-PHASE-A-READ-ONLY-AUDIT.md → components/teacher/TeacherSidebar.tsx
- `Appendix C: Definitions` --references--> `useAuthSnapshot()`  [INFERRED]
  roadmap/reports/UI-REDESIGN-PHASE-A-READ-ONLY-AUDIT.md → lib/useAuthSnapshot.ts
- `StartButton()` --calls--> `Button`  [EXTRACTED]
  app/dashboard/student/practice-tests/[bookId]/page.tsx → components/ui/button.tsx
- `TestHeaderProps` --references--> `TestMetaResponse`  [EXTRACTED]
  components/exam-test/TestHeader.tsx → types/exam-test.ts

## Import Cycles
- None detected.

## Communities (116 total, 15 thin omitted)

### Community 0 - "PreviewPanel.tsx"
Cohesion: 0.06
Nodes (35): CreateHomeworkPage(), metadata, AnswerOption(), AnswerOptionProps, ExplanationCard(), ExplanationCardProps, HomeworkQuestion(), HomeworkQuestionProps (+27 more)

### Community 1 - "DashboardLayout"
Cohesion: 0.07
Nodes (26): PageProps, StudentClassSchedulePage(), PlusIcon(), TeacherClassesPage(), UsersIcon(), PageProps, TeacherCourseSessionsPage(), PageProps (+18 more)

### Community 2 - "books/[id]/page.tsx"
Cohesion: 0.11
Nodes (37): BookTestsPage(), StartButton(), StartButtonProps, TestCardSkeleton(), AssignmentDetailPage(), BookDetailPage(), ExamAssignment, ExamBook (+29 more)

### Community 3 - "assignment.service.ts"
Cohesion: 0.08
Nodes (31): formatDeadline(), SessionAssignmentsPanel(), SessionAssignmentsPanelProps, STATUS_LABELS, STATUS_STYLES, normalizeAssignment(), normalizeStatus(), AssignmentPart (+23 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (39): eslintConfig, dependencies, axios@^1.15.2, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^10.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^1.25.0, next@16.2.3 (+31 more)

### Community 5 - "AssignmentManagementView.tsx"
Cohesion: 0.10
Nodes (27): CollapsibleSection(), CollapsibleSectionProps, LEVEL_BG, LEVEL_BORDER, LEVEL_PADDING, EntityModal(), EMPTY_PART, PartForm (+19 more)

### Community 6 - "Button"
Cohesion: 0.19
Nodes (24): EditAssignmentDialog(), CreateAssignmentDialog(), DeleteDialog(), ExamAssignment, ImportDialog(), CreateTestDialog(), EditBookDialog(), ImportTestDialog() (+16 more)

### Community 7 - "TestModeModal.tsx"
Cohesion: 0.09
Nodes (25): TestModeModal(), TestModeModalProps, DialogContentProps, DialogContext, DialogContextValue, DialogProps, DialogTrigger(), useDialog() (+17 more)

### Community 8 - "homework/[id]/page.tsx"
Cohesion: 0.08
Nodes (26): buildSidebarItems(), ConfirmDialog(), flattenQuestions(), HomeworkPage(), PageProps, SaveBadge, SaveBadgeUI(), ViewState (+18 more)

### Community 9 - "1. Exam Assignments"
Cohesion: 0.06
Nodes (33): 1. Exam Assignments, 2. Exam Books, 3. Exam Tests, 4. Statistics, Attempts, Book Statistics, Change Assignment, Chi tiết Assignment (+25 more)

### Community 10 - "study-sets/[setId]/page.tsx"
Cohesion: 0.08
Nodes (11): ManageFlashcardsPage(), FlashcardFormModal(), Props, ImportExcelModal(), Props, Props, SortableFlashcardItem(), @dnd-kit/sortable (+3 more)

### Community 11 - "app/page.tsx"
Cohesion: 0.10
Nodes (21): Home(), courses, Courses(), CTA(), FAQ(), faqs, featureAccents, features (+13 more)

### Community 12 - "constants/schedule.ts"
Cohesion: 0.14
Nodes (18): HomeworkStatus(), HomeworkStatusProps, STATUS_CONFIG, LessonBadge(), LessonBadgeProps, STATUS_CONFIG, LessonCardProps, LessonDrawer() (+10 more)

### Community 13 - "getApiErrorMessage"
Cohesion: 0.09
Nodes (19): AssignmentFormModal(), handleSubmit(), PartsPanel(), handleSubmit(), openCreate(), QuestionGroupsPanel(), handleSubmit(), openCreate() (+11 more)

### Community 14 - "UI-REDESIGN-PHASE-B1-B2-IMPLEMENTATION-REPORT.md"
Cohesion: 0.07
Nodes (29): 10. Files Deleted, 11. Authentication Preservation, 12. Verification Results, 13. Known Limitations, 14. Remaining Risks, 15. Recommended Next Phase, 1. Executive Summary, 2. Design System Changes (`app/globals.css`) (+21 more)

### Community 15 - "services/flashcard.ts"
Cohesion: 0.13
Nodes (22): formatLastStudied(), getAuthor(), getProgress(), SortBy, statValue(), StudentFlashcardsPage(), chartItems(), PageProps (+14 more)

### Community 16 - "ExamSession.tsx"
Cohesion: 0.12
Nodes (17): ExamSession(), Props, Props, QuestionCard(), Props, QuestionNav(), Props, QuestionOption() (+9 more)

### Community 17 - "test/page.tsx"
Cohesion: 0.12
Nodes (24): buildFallbackQuestions(), formatAnswer(), formatTime(), getAccuracyMeta(), getQuestionInstruction(), getQuestionKey(), getQuestionPrompt(), getQuestionText() (+16 more)

### Community 18 - "button.tsx"
Cohesion: 0.19
Nodes (14): MockTestClientProps, MockIntroPage(), PracticeIntroPage(), ResultPage(), BookCardSkeleton(), PracticeTestsPage(), CollapsibleBookCard(), ButtonProps (+6 more)

### Community 19 - "login/page.tsx"
Cohesion: 0.18
Nodes (15): ForgotPasswordPage(), LoginForm, LoginPage(), onSubmit(), normalizeRole(), RegisterForm, RegisterPage(), ResetPasswordPage() (+7 more)

### Community 20 - "exam-test.ts"
Cohesion: 0.14
Nodes (15): ExamHeaderProps, MockExamLayoutProps, PartNavigationProps, QuestionCard(), QuestionCardProps, QuestionGroup(), QuestionGroupProps, QuestionNavigatorDrawerProps (+7 more)

### Community 21 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (18): handleSubmit(), ExamAssignmentsPage(), loadAssignments(), normalizeAssignment(), unwrapList(), ExamBooksPage(), DropdownMenu(), DropdownMenuContent() (+10 more)

### Community 22 - "practice.ts"
Cohesion: 0.17
Nodes (16): State, State, State, CreateAttemptPayload, practiceTestService, ActiveAttempt, AttemptMode, ExamBook (+8 more)

### Community 23 - "react"
Cohesion: 0.12
Nodes (11): CardsIcon(), HeartIcon(), LayersIcon(), PlayIcon(), StudySetsPage(), AuthLayoutProps, DuplicateStudySetModal(), Props (+3 more)

### Community 24 - "learn/page.tsx"
Cohesion: 0.18
Nodes (18): fallbackDistractors, formatDuration(), getAudioUrl(), getCorrectAnswer(), getExample(), getExampleTranslation(), getExplanation(), getOptions() (+10 more)

### Community 25 - "write/page.tsx"
Cohesion: 0.16
Nodes (19): buildHint(), getAudioUrl(), getCorrectTerm(), getDefinition(), getExample(), getExampleTranslation(), getPartOfSpeech(), getPronunciation() (+11 more)

### Community 26 - "classes/[classId]/page.tsx"
Cohesion: 0.15
Nodes (15): ArrowLeftIcon(), BookOpenIcon(), ClassDetailsPage(), fetchData(), handleStudentAdded(), MOCK_COURSE_CONTENT, PlusIcon(), TrashIcon() (+7 more)

### Community 27 - "SessionMaterialsPanel.tsx"
Cohesion: 0.13
Nodes (12): formatFileSize(), getSessionLabel(), SessionMaterialsPanel(), handleDrop(), handleFileInput(), uploadFiles(), SessionMaterialsPanelProps, materialService (+4 more)

### Community 28 - "app/layout.tsx"
Cohesion: 0.14
Nodes (12): beVietnamPro, inter, metadata, RootLayout(), Footer(), displayName(), extractRoles(), Navbar() (+4 more)

### Community 29 - "mock/schedule.ts"
Cohesion: 0.11
Nodes (14): CalendarEventProps, ClassSummaryProps, CalendarOverviewEvent, CLASS_COLOR_STYLES, foundationLessons, ieltsLessons, ieltsWritingLessons, STUDENT_CALENDAR_EVENTS (+6 more)

### Community 30 - "CollapsibleBookCard.tsx"
Cohesion: 0.16
Nodes (16): CollapsibleBookCardProps, formatDateTime(), formatDuration(), FULL_PARTS, getAttemptScopeLabel(), getModeLabel(), getStatusLabel(), HistoryPanel() (+8 more)

### Community 31 - "student-exam-module.md"
Cohesion: 0.10
Nodes (19): 10. Vocabulary, 11. History, 1. Exam Books, 2. Test List, 3. Chọn chế độ, 4. Làm bài, 5. Submit, 6. Review (+11 more)

### Community 32 - "teacher/page.tsx"
Cohesion: 0.19
Nodes (15): AdminDashboardPage(), CheckCircleIcon(), FlameIcon(), StudentDashboardPage(), TargetIcon(), ZapIcon(), BarChartIcon(), ClipboardCheckIcon() (+7 more)

### Community 33 - "next"
Cohesion: 0.11
Nodes (11): Difficulty, DIFFICULTY_OPTIONS, Feedback, MatchCard, MatchPair, PageProps, SAMPLE_PAIRS, courses (+3 more)

### Community 34 - "student/schedule/page.tsx"
Cohesion: 0.16
Nodes (12): COLORS, StudentScheduleOverviewPage(), TeacherScheduleOverviewPage(), CalendarToolbar(), MONTHS, CourseLegend(), CourseLegendItem, CourseLegendProps (+4 more)

### Community 35 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 36 - "CourseCreateForm.tsx"
Cohesion: 0.20
Nodes (13): Category, onSubmit(), getApiErrorMessage(), LEVEL_OPTIONS, formatLevel(), formatUpdatedAt(), TeacherCourseList(), courseService (+5 more)

### Community 37 - "profile/page.tsx"
Cohesion: 0.18
Nodes (12): ChangePasswordPage(), normalizeRole(), ProfilePage(), ProfileUser, resolveRole(), UserRole, ChangePassword(), getDashboardHref() (+4 more)

### Community 38 - "STUDENT_SIDEBAR_ITEMS"
Cohesion: 0.13
Nodes (9): ClassDetail, ClassDetailPage(), ClassSession, CourseCard(), LEVEL_COLORS, LEVEL_LABELS, MyCoursesPage(), SkeletonCard() (+1 more)

### Community 39 - "ClassSessionsView.tsx"
Cohesion: 0.14
Nodes (12): CalendarIcon(), ChevronDownIcon(), ClassSessionsViewProps, formatTimeFromDB(), PlusIcon(), SessionMenu(), SessionTypeBadge(), StatusBadge() (+4 more)

### Community 40 - "session.type.ts"
Cohesion: 0.24
Nodes (11): FormState, normalizeSession(), normalizeSessionList(), normalizeStatus(), sessionService, teacherService, CourseSession, CreateCourseSessionRequest (+3 more)

### Community 41 - "review/[attemptId]/page.tsx"
Cohesion: 0.21
Nodes (11): ErrorState(), LoadingSkeleton(), QuestionCard(), QuestionContextSection(), QuestionPanel(), ReviewSessionPage(), QuestionNavigatorDrawer(), formatTime() (+3 more)

### Community 42 - "axios.ts"
Cohesion: 0.18
Nodes (9): api, failedQueue, storage, authService, examTestApi, AuthRole, AuthUser, LoginRequest (+1 more)

### Community 43 - "📘 E-Learning Frontend (Next.js App Router)"
Cohesion: 0.12
Nodes (16): 1. Component không render, 2. Hydration Error, 🔐 Authentication (Planned), ⚠️ Các lỗi thường gặp, 🏗️ Cấu trúc thư mục, 🎨 Design System & UI, 📘 E-Learning Frontend (Next.js App Router), ⭐ Ghi chú (+8 more)

### Community 44 - "ClassSessionsView"
Cohesion: 0.20
Nodes (11): CancelSessionModal(), CancelSessionModalProps, ClassSessionsView(), fetchSessions(), handleCancel(), handleComplete(), handleCreateExtraSession(), handleGenerateSchedule() (+3 more)

### Community 45 - "OptionsPanel.tsx"
Cohesion: 0.19
Nodes (9): buildDefaultRows(), LABELS, OptionsPanel(), handleKeyDown(), handleSave(), OptionsPanelProps, optionsToRows(), Row (+1 more)

### Community 46 - "CourseSessionsView.tsx"
Cohesion: 0.20
Nodes (10): CourseSessionsView(), handleReorder(), CourseSessionsViewProps, formatLevel(), formatPrice(), applySessionOrder(), emptyForm(), getApiErrorMessage() (+2 more)

### Community 47 - "SortableSessionList.tsx"
Cohesion: 0.29
Nodes (11): formatDate(), formatTime(), formatTimeRange(), getSessionLabel(), STATUS_LABELS, STATUS_STYLES, SessionCard(), SortableSessionItem() (+3 more)

### Community 48 - "accordion.tsx"
Cohesion: 0.20
Nodes (11): Accordion(), AccordionContent(), AccordionContentProps, AccordionContext, AccordionContextValue, AccordionItem(), AccordionItemProps, AccordionProps (+3 more)

### Community 49 - "axios-auth.test.mjs"
Cohesion: 0.14
Nodes (6): config1, config2, failedQueue, mockStore, queuePromises, storage

### Community 50 - "types/class.ts"
Cohesion: 0.18
Nodes (9): EditSessionModal(), EditSessionModalProps, ClassSessionItem, CreateExtraSessionParams, GenerateScheduleParams, RescheduleParams, SessionStatus, SessionType (+1 more)

### Community 51 - "TeacherSidebar.tsx"
Cohesion: 0.36
Nodes (11): menuItems, TeacherSidebar(), Sidebar(), SidebarContent(), SidebarGroup(), SidebarGroupContent(), SidebarGroupLabel(), SidebarMenu() (+3 more)

### Community 52 - "UI/UX Redesign - Phase A: Read-Only Audit Report"
Cohesion: 0.15
Nodes (12): 12. Files to Review/Modify, 13. Conclusion, 1. Repository Verification, 7.1 Total Routes, 7.2 Route Categories, 7. Pages & Routes Inventory, Admin Dashboard Files, Appendix A: Audit Methodology (+4 more)

### Community 53 - "[sessionId]/page.tsx"
Cohesion: 0.30
Nodes (11): ArrowLeftIcon(), CalendarIcon(), CheckCircleIcon(), ClockIcon(), FileTextIcon(), MapPinIcon(), PenToolIcon(), SessionDetail (+3 more)

### Community 54 - "assignments/[id]/page.tsx"
Cohesion: 0.38
Nodes (9): ExportDialog(), mockQuestions, partColors, ChangeAssignmentDialog(), Select(), SelectContent(), SelectItem(), SelectTrigger() (+1 more)

### Community 55 - "ProfileForm.tsx"
Cohesion: 0.23
Nodes (8): buildInitialState(), Field(), FormState, Input(), ProfileForm(), ProfileFormProps, Select(), UserRole

### Community 56 - "TeacherCalendar.tsx"
Cohesion: 0.23
Nodes (8): CalendarEvent(), CalendarGrid(), CalendarGridProps, getMonthGrid(), TeacherCalendar(), TeacherCalendarProps, toDateKey(), WEEKDAY_HEADERS

### Community 57 - "Design System Inspired by Meta (Store)"
Cohesion: 0.17
Nodes (12): 1. Visual Theme & Atmosphere, 6. Depth & Elevation, 7. Do's and Don'ts, 8. Responsive Behavior, Breakpoints, Collapsing Strategy, Decorative Depth, Design System Inspired by Meta (Store) (+4 more)

### Community 58 - "MatchModePage"
Cohesion: 0.25
Nodes (9): formatTime(), MatchModePage(), changeDifficulty(), handleShuffle(), loadMatch(), restart(), startRound(), normalizeCards() (+1 more)

### Community 59 - "Sidebar.tsx"
Cohesion: 0.25
Nodes (7): EXACT_ROOT_PATHS, getDisplayName(), getInitials(), getUserEmail(), isSidebarItemActive(), Sidebar(), SidebarProps

### Community 60 - "ClassScheduleView.tsx"
Cohesion: 0.25
Nodes (9): ClassScheduleView(), ClassScheduleViewProps, FILTERS, ClassSummary(), RoadmapView(), BreadcrumbItem, ScheduleBreadcrumb(), ScheduleBreadcrumbProps (+1 more)

### Community 61 - "WeeklySchedule.tsx"
Cohesion: 0.27
Nodes (8): EmptyState(), EmptyStateProps, LessonCard(), getWeekdayIndex(), WeeklySchedule(), WeeklyScheduleProps, parseLessonDate(), WEEKDAY_LABELS

### Community 62 - "FluentPath Design System"
Cohesion: 0.18
Nodes (11): 10) Responsive System, 11) Animation Rules, 14) Future Prompt Rules for Cursor, 4) Spacing System, 5) Border Radius System, Appendix: Existing Utility Tokens (Code Source), Duration rules, FluentPath Design System (+3 more)

### Community 63 - "8) Component Rules"
Cohesion: 0.18
Nodes (11): 8) Component Rules, Cards (course/feature/testimonial/faq), Footer, Hero, Inputs (chuẩn cho trang tương lai), Navbar, Pricing Cards, Sections (+3 more)

### Community 64 - "EZE UI/UX REDESIGN — PHASE A1 RECONCILIATION REPORT"
Cohesion: 0.18
Nodes (10): 1. Executive Summary, 2. Authentication Findings (Corrected), 3. Admin Scope Findings (Verified), 4. Practice Test Findings (Verified), 5. Lint & Testing Reconciliation, 6. Route and Role Reconciliation, 7. Shared Sidebar Architecture Recommendation, 8. Revised Phase B–F Implementation Plan (+2 more)

### Community 65 - "MockTestClient"
Cohesion: 0.24
Nodes (5): MockSessionPage(), formatTime(), getInstruction(), MockTestClient(), PracticeTestSessionPage()

### Community 66 - "ExamTopBar.tsx"
Cohesion: 0.24
Nodes (5): ExamTopBar(), ExamTopBarProps, MockExamLayout(), MobileNav(), useTimer()

### Community 67 - "EZE English / FluentPath Frontend Routes"
Cohesion: 0.22
Nodes (6): 1. Route Inventory Overview, 2. Detailed Route Inventory & Implementation Status, 3. Planned Future Routes (Product Roadmap), 4. Development & Navigation Conventions, Categorized Summary:, EZE English / FluentPath Frontend Routes

### Community 68 - "useAuthSnapshot.ts"
Cohesion: 0.27
Nodes (7): AuthSnapshot, EMPTY_SNAPSHOT, getServerSnapshot(), getSnapshot(), subscribe(), useAuthSnapshot(), Appendix C: Definitions

### Community 69 - "FlashcardStudyPage"
Cohesion: 0.25
Nodes (4): FlashcardStudyPage(), handleShuffleChange(), restart(), shuffleCards()

### Community 70 - "Header.tsx"
Cohesion: 0.33
Nodes (6): DashboardHeader(), DashboardHeaderProps, formatDateTime(), getDisplayName(), getGreeting(), getInitials()

### Community 71 - "AssignmentFormModal.tsx"
Cohesion: 0.22
Nodes (6): AssignmentFormModalProps, DEFAULT_FORM, FormState, SELECT_CLASS, ASSIGNMENT_TYPE_OPTIONS, AssignmentType

### Community 72 - "SessionActions"
Cohesion: 0.22
Nodes (4): actionButtonClass(), SessionActions(), SessionEditModal(), handleSubmit()

### Community 74 - "2. Color Palette & Roles"
Cohesion: 0.25
Nodes (8): 2. Color Palette & Roles, Base Color Spectrum (FDS), Gradient System, Neutrals & Text, Primary, Secondary & Accent, Semantic & Accent, Surface & Background

### Community 75 - "flashcards/[setId]/page.tsx"
Cohesion: 0.33
Nodes (4): getMeta(), modes, PageProps, StudySetDetailPage()

### Community 76 - "ExamResultPanel.tsx"
Cohesion: 0.52
Nodes (6): ExamResultPanel(), ExamResultPanelProps, formatDate(), HistoryRow(), ScoreRing(), AttemptRecord

### Community 77 - "4. Component Stylings"
Cohesion: 0.29
Nodes (7): 4. Component Stylings, Buttons, Cards & Containers, Image Treatment, Inputs & Forms, Navigation, Product-Specific Sections

### Community 79 - "GenerateScheduleModal.tsx"
Cohesion: 0.33
Nodes (3): GenerateScheduleModal(), GenerateScheduleModalProps, WEEKDAYS

### Community 81 - "7) Button Design Rules"
Cohesion: 0.33
Nodes (6): 7) Button Design Rules, Active/Focus (chuẩn hóa bổ sung), Ghost Button, Large CTA Button, Primary Button, Secondary Button

### Community 83 - "5. Layout Principles"
Cohesion: 0.40
Nodes (5): 5. Layout Principles, Border Radius Scale, Grid & Container, Spacing System, Whitespace Philosophy

### Community 84 - "2) Color System"
Cohesion: 0.40
Nodes (5): 2) Color System, Core Palette (đang dùng thực tế), Dark mode equivalents, Gradient sử dụng, Semantic Colors (chuẩn hóa cho các trang tương lai)

### Community 85 - "9) Layout Rules"
Cohesion: 0.40
Nodes (5): 9) Layout Rules, Behavior theo màn hình, Container, Grid, Section spacing

### Community 86 - "⚙️ Cài đặt & chạy project"
Cohesion: 0.40
Nodes (5): 1. Cài đặt dependencies, 2. Cấu hình biến môi trường (`.env`), 3. Chạy môi trường phát triển, 4. Build kiểm tra sản phẩm, ⚙️ Cài đặt & chạy project

### Community 87 - "🧩 Các thành phần chính"
Cohesion: 0.40
Nodes (5): 1. Navbar, 2. Hero Section, 3. CourseList, 4. Footer, 🧩 Các thành phần chính

### Community 88 - "11. Recommended Implementation Plan (Phase B)"
Cohesion: 0.40
Nodes (5): 11. Recommended Implementation Plan (Phase B), Phase B1: Architecture Unification (High Priority), Phase B2: Admin Dashboard Implementation (Critical), Phase B3: Design System Consistency (High Priority), Phase B4: Code Quality & Security (Medium Priority)

### Community 89 - "2.2 Navigation Systems"
Cohesion: 0.40
Nodes (5): 2.1 Current Structure Overview, 2.2 Navigation Systems, 2. Application Architecture, System 1: Dashboard Layout Sidebar (`@/components/dashboard/Sidebar`), System 2: Teacher Sidebar (`@/components/teacher/TeacherSidebar`)

### Community 90 - "CreateClassModal"
Cohesion: 0.67
Nodes (3): CreateClassModal(), generateClassCode(), handleSubmit()

### Community 94 - "3. Typography Rules"
Cohesion: 0.50
Nodes (4): 3. Typography Rules, Font Family, Hierarchy, Principles

### Community 95 - "9. Agent Prompt Guide"
Cohesion: 0.50
Nodes (4): 9. Agent Prompt Guide, Example Component Prompts, Iteration Guide, Quick Color Reference

### Community 96 - "3) Typography System"
Cohesion: 0.50
Nodes (4): 3) Typography System, Font family, Responsive typography guidance, Type scale (trích từ component thực tế)

### Community 97 - "10. Critical Issues Summary"
Cohesion: 0.50
Nodes (4): 10.1 Architecture, 10.2 Design System, 10.3 Functionality, 10. Critical Issues Summary

### Community 98 - "3. Role Analysis"
Cohesion: 0.50
Nodes (4): 3.1 Admin Role, 3.2 Student Role, 3.3 Teacher Role, 3. Role Analysis

### Community 99 - "6. Authentication & Authorization"
Cohesion: 0.50
Nodes (4): 6.1 Auth System, 6.2 Role Extraction, 6.3 Authorization Guard, 6. Authentication & Authorization

### Community 103 - "12) Writing Style"
Cohesion: 0.67
Nodes (3): 12) Writing Style, Giọng thương hiệu, Mẫu heading/CTA nên dùng

### Community 104 - "13) Do / Don't"
Cohesion: 0.67
Nodes (3): 13) Do / Don't, DO, DON'T

### Community 105 - "1) Brand Identity"
Cohesion: 0.67
Nodes (3): 1) Brand Identity, Cảm xúc người dùng cần nhận được, Tính cách thương hiệu

### Community 106 - "6) Shadow / Depth System"
Cohesion: 0.67
Nodes (3): 6) Shadow / Depth System, Quy tắc depth, Tokens đang dùng

### Community 107 - "4. Design System Analysis"
Cohesion: 0.67
Nodes (3): 4.1 Color Tokens (`app/globals.css`), 4.2 Component Library, 4. Design System Analysis

### Community 108 - "5. Navigation Inconsistencies"
Cohesion: 0.67
Nodes (3): 5.1 Sidebar Divergence, 5.2 Navbar Behavior, 5. Navigation Inconsistencies

### Community 109 - "8. Accessibility (WCAG) Assessment"
Cohesion: 0.67
Nodes (3): 8.1 Detected Issues, 8.2 Automated Lint Results, 8. Accessibility (WCAG) Assessment

### Community 110 - "9. Performance Considerations"
Cohesion: 0.67
Nodes (3): 9.1 Build Performance, 9.2 Image Optimization, 9. Performance Considerations

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `PreviewPanel.tsx`, `DashboardLayout`, `books/[id]/page.tsx`, `assignment.service.ts`, `package.json`, `AssignmentManagementView.tsx`, `Button`, `TestModeModal.tsx`, `homework/[id]/page.tsx`, `study-sets/[setId]/page.tsx`, `services/flashcard.ts`, `ExamSession.tsx`, `test/page.tsx`, `button.tsx`, `login/page.tsx`, `exam-test.ts`, `dropdown-menu.tsx`, `practice.ts`, `learn/page.tsx`, `write/page.tsx`, `classes/[classId]/page.tsx`, `SessionMaterialsPanel.tsx`, `app/layout.tsx`, `CollapsibleBookCard.tsx`, `next`, `student/schedule/page.tsx`, `CourseCreateForm.tsx`, `profile/page.tsx`, `STUDENT_SIDEBAR_ITEMS`, `ClassSessionsView.tsx`, `session.type.ts`, `review/[attemptId]/page.tsx`, `ClassSessionsView`, `OptionsPanel.tsx`, `CourseSessionsView.tsx`, `accordion.tsx`, `types/class.ts`, `TeacherSidebar.tsx`, `[sessionId]/page.tsx`, `assignments/[id]/page.tsx`, `ProfileForm.tsx`, `TeacherCalendar.tsx`, `Sidebar.tsx`, `ClassScheduleView.tsx`, `WeeklySchedule.tsx`, `MockTestClient`, `ExamTopBar.tsx`, `useAuthSnapshot.ts`, `Header.tsx`, `AssignmentFormModal.tsx`, `flashcards/[setId]/page.tsx`, `GenerateScheduleModal.tsx`, `RescheduleModal.tsx`, `ShiftSessionsModal.tsx`?**
  _High betweenness centrality (0.342) - this node is a cross-community bridge._
- **Should `PreviewPanel.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `DashboardLayout`, `books/[id]/page.tsx`, `assignment.service.ts`, `package.json`, `AssignmentManagementView.tsx`, `Button`, `TestModeModal.tsx`, `homework/[id]/page.tsx`, `study-sets/[setId]/page.tsx`, `app/page.tsx`, `services/flashcard.ts`, `ExamSession.tsx`, `test/page.tsx`, `button.tsx`, `login/page.tsx`, `react`, `learn/page.tsx`, `write/page.tsx`, `classes/[classId]/page.tsx`, `app/layout.tsx`, `mock/schedule.ts`, `CollapsibleBookCard.tsx`, `teacher/page.tsx`, `student/schedule/page.tsx`, `CourseCreateForm.tsx`, `profile/page.tsx`, `STUDENT_SIDEBAR_ITEMS`, `review/[attemptId]/page.tsx`, `CourseSessionsView.tsx`, `TeacherSidebar.tsx`, `[sessionId]/page.tsx`, `assignments/[id]/page.tsx`, `Sidebar.tsx`, `ClassScheduleView.tsx`, `ExamTopBar.tsx`, `Header.tsx`, `flashcards/[setId]/page.tsx`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Should `DashboardLayout` be split into smaller, more focused modules?**
  _Cohesion score 0.07450980392156863 - nodes in this community are weakly interconnected._
- **Why does `DashboardLayout()` connect `DashboardLayout` to `study-sets/[setId]/page.tsx`, `services/flashcard.ts`, `test/page.tsx`, `react`, `learn/page.tsx`, `write/page.tsx`, `classes/[classId]/page.tsx`, `teacher/page.tsx`, `next`, `student/schedule/page.tsx`, `STUDENT_SIDEBAR_ITEMS`, `[sessionId]/page.tsx`, `MatchModePage`, `Sidebar.tsx`, `EZE UI/UX REDESIGN — PHASE A1 RECONCILIATION REPORT`, `useAuthSnapshot.ts`, `FlashcardStudyPage`, `Header.tsx`, `flashcards/[setId]/page.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `books/[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10693877551020409 - nodes in this community are weakly interconnected._
- **Should `assignment.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08048780487804878 - nodes in this community are weakly interconnected._