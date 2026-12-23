import AuthShell from "@/components/AuthShell";

export default function RegisterLayout({ children }) {
  return (
    <AuthShell
      title="Welcome to EcoCollect"
      subtitle="Create your account and start recycling the smart way."
    >
      {children}
    </AuthShell>
  );
}