import AuthShell from "@/components/AuthShell";

export default function LoginLayout({ children }) {
  return (
    <AuthShell
      title="Welcome back to EcoCollect"
      subtitle="Log in to manage your pickups and see your recycling progress."
    >
      {children}
    </AuthShell>
  );
}