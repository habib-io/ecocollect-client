import DashboardShell from "@/components/DashboardShell";

const links = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/request-pickup", label: "Request Pickup" },
  { href: "/dashboard/requests", label: "My Requests" },
  { href: "/dashboard/payments", label: "Payments" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default function CustomerLayout({ children }) {
  return (
    <DashboardShell brand="EcoCollect" role="customer" links={links}>
      {children}
    </DashboardShell>
  );
}