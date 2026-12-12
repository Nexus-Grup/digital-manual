import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ManagePlatformSidebar } from "@/_components/panel/platform/ManagePlatformSidebar/ManagePlatformSidebar";
export const instant = false;

const BASE = "/painel";

export default async function ManagePlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    
  const user = (await getCurrentUser())!;

  if (user.systemRole !== "ADMIN") {
    redirect(BASE);
  }

  return (
    <div className="container-global-page">
      <div className="container-stage">
        <ManagePlatformSidebar />  
        {children}
      </div>
    </div>
  );
}