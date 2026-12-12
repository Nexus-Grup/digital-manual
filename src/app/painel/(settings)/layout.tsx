import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  SettingsSidebar,
  type BrandCompany,
} from "@/_components/panel/settings/SettingsSidebar/SettingsSidebar";

export const instant = false;

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");

  const isAdmin = user.systemRole === "ADMIN";

  const [companyRows, brandRows, brandCompanies] = await Promise.all([
    isAdmin
      ? prisma.company.findMany({
          where: { isActive: true },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        })
      : prisma.userCompany
          .findMany({
            where: {
              userId: user.id,
              companyRole: "OWNER",
              company: { isActive: true },
            },
            select: { company: { select: { id: true, name: true } } },
            orderBy: { company: { name: "asc" } },
          })
          .then((rows) => rows.map((r) => r.company)),

    prisma.brand.findMany({
      where: {
        isActive: true,
        ...(isAdmin
          ? {}
          : {
              OR: [
                {
                  company: {
                    userCompanies: {
                      some: {
                        userId: user.id,
                        companyRole: { in: ["OWNER", "MANAGER"] },
                      },
                    },
                  },
                },
                { userBrands: { some: { userCompany: { userId: user.id } } } },
              ],
            }),
      },
      select: {
        id: true,
        name: true,
        companyId: true,
        company: {
          select: {
            userCompanies: {
              where: { userId: user.id },
              select: { companyRole: true },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    }),

    isAdmin
      ? prisma.company
          .findMany({
            where: { isActive: true },
            select: { id: true, name: true },
            orderBy: { name: "asc" },
          })
          .then((rows): BrandCompany[] =>
            rows.map((c) => ({ ...c, role: "ADMIN", canCreateBrand: true }))
          )
      : prisma.userCompany
          .findMany({
            where: { userId: user.id, company: { isActive: true } },
            select: {
              companyRole: true,
              company: { select: { id: true, name: true } },
            },
            orderBy: { company: { name: "asc" } },
          })
          .then((rows): BrandCompany[] =>
            rows.map((r) => ({
              id: r.company.id,
              name: r.company.name,
              role: r.companyRole,
              canCreateBrand: r.companyRole === "OWNER",
            }))
          ),
  ]);

  const companies = companyRows.map((c) => ({
    id: c.id,
    name: c.name,
    canEdit: true,
  }));

  const brands = brandRows.map((b) => ({
    id: b.id,
    name: b.name,
    companyId: b.companyId,
    canEdit:
      isAdmin ||
      b.company.userCompanies.some(
        (uc) => uc.companyRole === "OWNER" || uc.companyRole === "MANAGER"
      ),
  }));

  const showCompanies = isAdmin || companies.length > 0;

  const showBrands =
    isAdmin ||
    brandCompanies.some((c) => c.role === "OWNER" || c.role === "MANAGER");

  return (
    <div className="container-global-page">
      <div className="container-stage">
        <SettingsSidebar
          companies={companies}
          brands={brands}
          brandCompanies={brandCompanies}
          showCompanies={showCompanies}
          showBrands={showBrands}
        />
        <main id="conteudo" className="container-stage-section">
          {children}
        </main>
        
      </div>
    </div>
  );
}