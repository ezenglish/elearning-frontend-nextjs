"use client";

import { useMemo, useState } from "react";
import { storage } from "@/lib/storage";
import { notify } from "@/lib/notify";
import { useConfirm } from "@/components/ui/confirm-dialog";

type UserRole = "student" | "teacher" | "admin";

type ProfileFormProps = {
  role: UserRole;
  initialName: string;
  initialEmail: string;
};

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
  address: string;
  city: string;
  country: string;
  bio: string;
  targetToeic: string;
  level: string;
  weeklyHours: string;
  specialization: string;
  experienceYears: string;
  certificateLink: string;
  teacherBio: string;
  department: string;
  position: string;
  accessLevel: string;
};

function buildInitialState(name: string, email: string): FormState {
  return {
    fullName: name,
    email,
    phone: "",
    birthDate: "",
    gender: "Không muốn tiết lộ",
    address: "",
    city: "",
    country: "Việt Nam",
    bio: "",
    targetToeic: "550",
    level: "Mất gốc",
    weeklyHours: "6",
    specialization: "",
    experienceYears: "2",
    certificateLink: "",
    teacherBio: "",
    department: "Vận hành",
    position: "Quản trị hệ thống",
    accessLevel: "Toàn quyền",
  };
}

function validateProfile(form: FormState, role: UserRole): Record<string, string> {
  const next: Record<string, string> = {};

  if (!form.fullName.trim()) next.fullName = "Vui lòng nhập họ và tên.";
  else if (form.fullName.trim().length < 2)
    next.fullName = "Họ và tên cần ít nhất 2 ký tự.";

  if (form.phone.trim() && !/^[0-9+\s().-]{8,15}$/.test(form.phone.trim())) {
    next.phone = "Số điện thoại chưa đúng định dạng.";
  }

  if (role === "student") {
    if (!form.targetToeic.trim()) {
      next.targetToeic = "Vui lòng nhập điểm TOEIC mục tiêu.";
    } else if (!/^\d{1,4}$/.test(form.targetToeic.trim())) {
      next.targetToeic = "Điểm TOEIC mục tiêu phải là số.";
    } else if (Number(form.targetToeic) > 990) {
      next.targetToeic = "Điểm TOEIC mục tiêu tối đa là 990.";
    }

    if (!form.weeklyHours.trim()) {
      next.weeklyHours = "Vui lòng nhập số giờ học mỗi tuần.";
    } else if (!/^\d{1,2}$/.test(form.weeklyHours.trim())) {
      next.weeklyHours = "Số giờ học mỗi tuần phải là số.";
    } else if (Number(form.weeklyHours) > 80) {
      next.weeklyHours = "Số giờ học mỗi tuần không nên vượt quá 80.";
    }
  }

  if (role === "teacher") {
    if (!form.specialization.trim()) {
      next.specialization = "Vui lòng nhập chuyên môn.";
    }
    if (!form.experienceYears.trim()) {
      next.experienceYears = "Vui lòng nhập số năm kinh nghiệm.";
    } else if (
      !/^\d{1,2}([.,]\d{1,2})?$/.test(form.experienceYears.trim()) ||
      Number(form.experienceYears.replace(",", ".")) > 60
    ) {
      next.experienceYears = "Kinh nghiệm phải là số hợp lệ (0-60 năm).";
    }
    if (
      form.certificateLink.trim() &&
      !/^https?:\/\/\S+$/i.test(form.certificateLink.trim())
    ) {
      next.certificateLink =
        "Link chứng chỉ phải bắt đầu bằng http:// hoặc https://.";
    }
  }

  if (role === "admin") {
    if (!form.department.trim()) next.department = "Vui lòng nhập phòng ban.";
    if (!form.position.trim()) next.position = "Vui lòng nhập chức vụ.";
  }

  return next;
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      <span className="mt-1.5 block min-h-4 text-xs text-red-500">{error ?? ""}</span>
    </label>
  );
}

function Input({
  value,
  onChange,
  onBlur,
  type = "text",
  readOnly = false,
  placeholder,
  invalid = false,
}: {
  value: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  type?: string;
  readOnly?: boolean;
  placeholder?: string;
  invalid?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      readOnly={readOnly}
      onChange={(event) => onChange?.(event.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      aria-invalid={invalid || undefined}
      className={`h-12 w-full rounded-xl border px-4 text-sm text-slate-900 outline-none transition focus:ring-2 ${
        invalid
          ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-200"
          : "border-slate-300 focus:border-blue-500 focus:ring-blue-200"
      } ${readOnly ? "bg-slate-100 text-slate-500" : "bg-white"}`}
    />
  );
}

function Select({
  value,
  onChange,
  options,
  disabled = false,
}: {
  value: string;
  onChange?: (value: string) => void;
  options: string[];
  disabled?: boolean;
}) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(event) => onChange?.(event.target.value)}
      className={`h-12 w-full rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 ${
        disabled ? "bg-slate-100 text-slate-500" : "bg-white"
      }`}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default function ProfileForm({
  role,
  initialName,
  initialEmail,
}: ProfileFormProps) {
  const confirm = useConfirm();
  const initialState = useMemo(
    () => buildInitialState(initialName, initialEmail),
    [initialEmail, initialName]
  );

  const [form, setForm] = useState<FormState>(initialState);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);

  const errors = useMemo(() => validateProfile(form, role), [form, role]);
  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initialState),
    [form, initialState]
  );

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const touch = (key: keyof FormState) => {
    setTouched((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const fieldError = (key: keyof FormState) =>
    touched[key] ? errors[key] ?? "" : "";

  const onCancel = async () => {
    if (isDirty) {
      const confirmed = await confirm({
        title: "Hủy thay đổi hồ sơ?",
        description:
          "Các thông tin bạn vừa chỉnh sửa nhưng chưa lưu sẽ bị mất.",
        confirmLabel: "Hủy thay đổi",
        cancelLabel: "Tiếp tục chỉnh sửa",
        variant: "warning",
      });
      if (!confirmed) return;
    }
    setForm(initialState);
    setTouched({});
    notify.info("Đã hủy thay đổi.");
  };

  const onSave = async () => {
    setTouched(
      Object.fromEntries(Object.keys(form).map((key) => [key, true]))
    );
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));

      const currentUser = storage.getUser();
      if (currentUser) {
        storage.setUser({
          ...currentUser,
          full_name: form.fullName,
          name: form.fullName,
        });
      }

      notify.success("Cập nhật hồ sơ thành công.");
    } catch {
      notify.error("Không thể lưu thông tin. Vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold tracking-tight text-slate-900">Cập nhật hồ sơ</h2>
      <p className="mt-1 text-sm text-slate-600">
        Điền đầy đủ thông tin để tối ưu trải nghiệm học tập và hỗ trợ từ hệ thống.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Họ và tên" error={fieldError("fullName")}>
          <Input
            value={form.fullName}
            onChange={(v) => update("fullName", v)}
            onBlur={() => touch("fullName")}
            invalid={Boolean(fieldError("fullName"))}
          />
        </Field>
        <Field label="Email">
          <Input value={form.email} readOnly />
        </Field>
        <Field label="Số điện thoại" error={fieldError("phone")}>
          <Input
            value={form.phone}
            onChange={(v) => update("phone", v)}
            onBlur={() => touch("phone")}
            invalid={Boolean(fieldError("phone"))}
            placeholder="VD: 0901 234 567"
          />
        </Field>
        <Field label="Ngày sinh">
          <Input
            type="date"
            value={form.birthDate}
            onChange={(v) => update("birthDate", v)}
          />
        </Field>
        <Field label="Giới tính">
          <Select
            value={form.gender}
            onChange={(v) => update("gender", v)}
            options={["Nam", "Nữ", "Khác", "Không muốn tiết lộ"]}
          />
        </Field>
        <Field label="Địa chỉ">
          <Input value={form.address} onChange={(v) => update("address", v)} />
        </Field>
        <Field label="Thành phố">
          <Input value={form.city} onChange={(v) => update("city", v)} />
        </Field>
        <Field label="Quốc gia">
          <Input value={form.country} onChange={(v) => update("country", v)} />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Giới thiệu bản thân">
          <textarea
            value={form.bio}
            onChange={(event) => update("bio", event.target.value)}
            rows={4}
            className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            placeholder="Chia sẻ mục tiêu hoặc thói quen học tập của bạn..."
          />
        </Field>
      </div>

      {role === "student" ? (
        <section className="mt-6 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
          <h3 className="text-base font-bold text-slate-900">Mục tiêu học tập</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Điểm TOEIC mục tiêu" error={fieldError("targetToeic")}>
              <Input
                value={form.targetToeic}
                onChange={(v) => update("targetToeic", v)}
                onBlur={() => touch("targetToeic")}
                invalid={Boolean(fieldError("targetToeic"))}
              />
            </Field>
            <Field label="Trình độ hiện tại">
              <Select
                value={form.level}
                onChange={(v) => update("level", v)}
                options={["Mất gốc", "Cơ bản", "Trung cấp", "Nâng cao"]}
              />
            </Field>
            <Field label="Số giờ học mỗi tuần" error={fieldError("weeklyHours")}>
              <Input
                value={form.weeklyHours}
                onChange={(v) => update("weeklyHours", v)}
                onBlur={() => touch("weeklyHours")}
                invalid={Boolean(fieldError("weeklyHours"))}
              />
            </Field>
          </div>
        </section>
      ) : null}

      {role === "teacher" ? (
        <section className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <h3 className="text-base font-bold text-slate-900">Thông tin giảng viên</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Chuyên môn" error={fieldError("specialization")}>
              <Input
                value={form.specialization}
                onChange={(v) => update("specialization", v)}
                onBlur={() => touch("specialization")}
                invalid={Boolean(fieldError("specialization"))}
              />
            </Field>
            <Field label="Kinh nghiệm (năm)" error={fieldError("experienceYears")}>
              <Input
                value={form.experienceYears}
                onChange={(v) => update("experienceYears", v)}
                onBlur={() => touch("experienceYears")}
                invalid={Boolean(fieldError("experienceYears"))}
              />
            </Field>
            <Field label="Link chứng chỉ" error={fieldError("certificateLink")}>
              <Input
                value={form.certificateLink}
                onChange={(v) => update("certificateLink", v)}
                onBlur={() => touch("certificateLink")}
                invalid={Boolean(fieldError("certificateLink"))}
              />
            </Field>
            <Field label="Mô tả bản thân">
              <Input value={form.teacherBio} onChange={(v) => update("teacherBio", v)} />
            </Field>
          </div>
        </section>
      ) : null}

      {role === "admin" ? (
        <section className="mt-6 rounded-xl border border-purple-100 bg-purple-50/50 p-4">
          <h3 className="text-base font-bold text-slate-900">Thông tin quản trị</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Phòng ban" error={fieldError("department")}>
              <Input
                value={form.department}
                onChange={(v) => update("department", v)}
                onBlur={() => touch("department")}
                invalid={Boolean(fieldError("department"))}
              />
            </Field>
            <Field label="Chức vụ" error={fieldError("position")}>
              <Input
                value={form.position}
                onChange={(v) => update("position", v)}
                onBlur={() => touch("position")}
                invalid={Boolean(fieldError("position"))}
              />
            </Field>
            <Field label="Cấp quyền truy cập">
              <Input value={form.accessLevel} readOnly />
            </Field>
          </div>
        </section>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
        >
          Hủy bỏ
        </button>
      </div>
    </section>
  );
}
