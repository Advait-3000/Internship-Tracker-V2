import React from "react";
import DashboardLayout from "@/shared/components/layout/DashboardLayout";
import ApplicationList from "@/features/application/components/ApplicationList";
import useAuth from "@/features/auth/hooks/useAuth";

const StudentApplications = () => {
  const { user, logout } = useAuth();

  const sidebarLinks = [
    { label: "Dashboard", to: "/student/dashboard" },
    { label: "Browse Internships", to: "/student/internships" },
    { label: "My Applications", to: "/student/applications" },
    { label: "My Profile", to: "/student/profile" },
  ];

  return (
    <DashboardLayout
      user={user || { name: "Student User", role: "student" }}
      sidebarLinks={sidebarLinks}
      onLogout={logout}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Applications
          </h1>
          <p className="text-sm text-gray-500">
            Track status and feedback for your submitted applications.
          </p>
        </div>

        <ApplicationList student />
      </div>
    </DashboardLayout>
  );
};

export default StudentApplications;
