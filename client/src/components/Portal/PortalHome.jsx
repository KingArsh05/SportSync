import { useLocation, useOutletContext } from "react-router-dom";

export default function PortalHome() {
  const location = useLocation();
  const context = useOutletContext();
  const user = context?.user;

  // Determine current section title based on path
  const path = location.pathname;
  let pageTitle = "Dashboard";
  if (path.includes("users")) pageTitle = "Users";
  else if (path.includes("bulk-admin")) pageTitle = "Bulk Admin";
  else if (path.includes("otp-monitor")) pageTitle = "OTP Monitor";
  else if (path.includes("events")) pageTitle = "Your Events";
  else if (path.includes("scanner")) pageTitle = "QR Scanner";
  else if (path.includes("event-controls")) pageTitle = "Event Controls";
  else if (path.includes("event-results")) pageTitle = "Event Results";
  else if (path.includes("bulk-add-event")) pageTitle = "Bulk Add Event";
  else if (path.includes("certificate-controls")) pageTitle = "Certificate Controls";
  else if (path.includes("certificates")) pageTitle = "Certificates";
  else if (path.includes("analytics")) pageTitle = "Analytics";
  else if (path.includes("export")) pageTitle = "Export Data";

  const displayName =
    user?.fullname ||
    (user?.username
      ? user.username.charAt(0).toUpperCase() + user.username.slice(1)
      : "Athlete");

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-black tracking-tight font-['Outfit'] text-slate-900 dark:text-white">
            {pageTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Welcome back,{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {displayName}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
