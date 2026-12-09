import DynamicSidebar from "@/components/admin/DynamicSidebar";
import Header from "@/components/admin/Header";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen overflow-x-hidden bg-gray-50">
      <DynamicSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 p-8">
          <AdminBreadcrumb />
          {children}
        </main>
      </div>
    </div>
  );
}