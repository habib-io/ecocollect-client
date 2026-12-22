import DashboardShell from "@/components/DashboardShell";

const links = [
  { href: "/operator/dashboard", label: "Dashboard", exact: true },
  { href: "/operator/requests", label: "My Requests" },
  { href: "/operator/recycling", label: "Recycling" },
  { href: "/operator/profile", label: "Profile" },
];

export default function OperatorLayout({ children }) {
  return (
    <DashboardShell brand="EcoCollect Operator" role="operator" links={links}>
      {children}
    </DashboardShell>
  );
}