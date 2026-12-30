import React from "react";
import DashboardLayout from "@/shared/components/layout/DashboardLayout";
import ApplicationList from "@/features/application/components/ApplicationList";
import useAuth from "@/features/auth/hooks/useAuth";

const CompanyApplications = () => {
  const { user, logout } = useAuth();

  const sidebarLinks = [
    { label: "Dashboard", to: "/company/dashboard" },
    { label: "Manage Internships", to: "/company/internships" },
    { label: "Review Applications", to: "/company/applications" },
  ];

  return (
    <DashboardLayout
      user={user || { name: "Company Rep", role: "company" }}
      sidebarLinks={sidebarLinks}
      onLogout={logout}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Applicant Profiles
          </h1>
          <p className="text-sm text-gray-500">
            Review student applications submitted for your postings.
          </p>
        </div>

        <ApplicationList />
      </div>
    </DashboardLayout>
  );
};

export default CompanyApplications;
