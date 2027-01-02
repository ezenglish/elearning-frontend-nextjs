import RequireAuth from "@/components/auth/RequireAuth";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="exam-font">
      <RequireAuth>{children}</RequireAuth>
    </div>
  );
}
