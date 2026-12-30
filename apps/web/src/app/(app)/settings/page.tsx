import { RequirePermission } from "@/features/auth/components";
import { CompanySettingsForm } from "@/features/settings";

export default function SettingsPage() {
  return (
    <RequirePermission permission="settings:edit">
      <CompanySettingsForm />
    </RequirePermission>
  );
}
