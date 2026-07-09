"use client";

import { useMemo, useState } from "react";
import { storage } from "@/src/lib/storage";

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

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function Input({
  value,
  onChange,
  type = "text",
  readOnly = false,
  placeholder,
}: {
  value: string;
  onChange?: (value: string) => void;
  type?: string;
  readOnly?: boolean;
  placeholder?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      readOnly={readOnly}
      onChange={(event) => onChange?.(event.target.value)}
      placeholder={placeholder}
      className={`h-12 w-full rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 ${
        readOnly ? "bg-slate-100 text-slate-500" : "bg-white"
      }`}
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
  const initialState = useMemo(
    () => buildInitialState(initialName, initialEmail),
    [initialEmail, initialName]
  );

  const [form, setForm] = useState<FormState>(initialState);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onCancel = () => {
    setForm(initialState);
    setMessage("Đã hủy thay đổi.");
  };

  const onSave = async () => {
    setIsSaving(true);
    setMessage("");
    await new Promise((resolve) => setTimeout(resolve, 700));

    const currentUser = storage.getUser();
    if (currentUser) {
      storage.setUser({
        ...currentUser,
        full_name: form.fullName,
        name: form.fullName,
      });
    }

    setMessage("Cập nhật hồ sơ thành công.");
    setIsSaving(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold tracking-tight text-slate-900">Cập nhật hồ sơ</h2>
      <p className="mt-1 text-sm text-slate-600">
        Điền đầy đủ thông tin để tối ưu trải nghiệm học tập và hỗ trợ từ hệ thống.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Họ và tên">
          <Input value={form.fullName} onChange={(v) => update("fullName", v)} />
        </Field>
        <Field label="Email">
          <Input value={form.email} readOnly />
        </Field>
        <Field label="Số điện thoại">
          <Input value={form.phone} onChange={(v) => update("phone", v)} />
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
            <Field label="Điểm TOEIC mục tiêu">
              <Input value={form.targetToeic} onChange={(v) => update("targetToeic", v)} />
            </Field>
            <Field label="Trình độ hiện tại">
              <Select
                value={form.level}
                onChange={(v) => update("level", v)}
                options={["Mất gốc", "Cơ bản", "Trung cấp", "Nâng cao"]}
              />
            </Field>
            <Field label="Số giờ học mỗi tuần">
              <Input
                value={form.weeklyHours}
                onChange={(v) => update("weeklyHours", v)}
              />
            </Field>
          </div>
        </section>
      ) : null}

      {role === "teacher" ? (
        <section className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <h3 className="text-base font-bold text-slate-900">Thông tin giảng viên</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Chuyên môn">
              <Input
                value={form.specialization}
                onChange={(v) => update("specialization", v)}
              />
            </Field>
            <Field label="Kinh nghiệm (năm)">
              <Input
                value={form.experienceYears}
                onChange={(v) => update("experienceYears", v)}
              />
            </Field>
            <Field label="Link chứng chỉ">
              <Input
                value={form.certificateLink}
                onChange={(v) => update("certificateLink", v)}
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
            <Field label="Phòng ban">
              <Input value={form.department} onChange={(v) => update("department", v)} />
            </Field>
            <Field label="Chức vụ">
              <Input value={form.position} onChange={(v) => update("position", v)} />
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
      <p className="mt-3 min-h-5 text-sm text-blue-600">{message}</p>
    </section>
  );
}

