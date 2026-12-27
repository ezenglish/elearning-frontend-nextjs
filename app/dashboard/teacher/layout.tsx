import RequireAuth from "@/components/auth/RequireAuth";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RequireAuth role="teacher">{children}</RequireAuth>;
}
