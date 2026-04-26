import type { ReactNode } from "react";

type AuthCardProps = {
  children: ReactNode;
};

export default function AuthCard({ children }: AuthCardProps) {
  return (
    <section className="soft-card animate-fade-in p-6 sm:p-7">
      {children}
    </section>
  );
}
