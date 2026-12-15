import AdminHeader from "@/components/admin/layout/AdminHeader";
import ContactSettingsCard from "@/components/admin/dashboard/ContactSettingsCard";

export default function AdminSettingsPage() {
  return (
    <>
      <AdminHeader title="Settings" />
      <main className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-gray-900">Website settings</h2>
          <p className="mt-2 text-sm text-gray-500">Manage the public contact details used across the NineX website.</p>
          <div className="mt-6"><ContactSettingsCard /></div>
        </div>
      </main>
    </>
  );
}
