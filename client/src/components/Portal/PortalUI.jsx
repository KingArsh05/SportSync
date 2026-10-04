export function Badge({ children, variant = "default", className = "" }) {
  const variantStyles = {
    default:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    success:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    warning:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    danger:
      "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
    info:
      "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
    purple:
      "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
    brand:
      "bg-linear-to-r from-cyan-500/15 via-blue-500/15 to-purple-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase border transition-colors ${
        variantStyles[variant] || variantStyles.default
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Avatar({ name = "User", size = "md", className = "" }) {
  const initial = (name?.trim()?.charAt(0) || "U").toUpperCase();
  const sizeMap = {
    sm: "w-8 h-8 text-xs rounded-lg",
    md: "w-9 h-9 text-sm rounded-xl",
    lg: "w-11 h-11 text-base rounded-xl",
    xl: "w-14 h-14 text-xl rounded-2xl",
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center font-black shrink-0 text-white bg-linear-to-tr from-cyan-500 via-blue-600 to-purple-600 shadow-sm select-none ${
        sizeMap[size] || sizeMap.md
      } ${className}`}
      title={name}
    >
      {initial}
      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
    </div>
  );
}

export function Card({ children, className = "", elevated = false, hover = false }) {
  return (
    <div
      className={`rounded-2xl transition-all duration-200 border ${
        elevated
          ? "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-cyan-500/20 shadow-xl"
          : "bg-white/95 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md"
      } ${
        hover
          ? "hover:shadow-lg hover:-translate-y-0.5 hover:border-cyan-500/40 dark:hover:border-cyan-400/40"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({ icon: Icon, title, description, badge, onClick, trend }) {
  return (
    <Card
      hover={!!onClick}
      className={`p-5 relative overflow-hidden flex flex-col justify-between group ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-cyan-500/0 to-transparent group-hover:via-cyan-400/80 transition-all duration-300" />
      <div>
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 group-hover:scale-105 group-hover:bg-cyan-500/15 transition-all">
            {Icon && <Icon className="w-5 h-5" />}
          </div>
          {badge && (
            <Badge variant="brand" className="text-[10px]">
              {badge}
            </Badge>
          )}
          {trend && (
            <span className="text-xs font-semibold text-emerald-500 flex items-center gap-0.5">
              ↑ {trend}
            </span>
          )}
        </div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-cyan-500 dark:group-hover:text-cyan-400 transition-colors">
          {title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </Card>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  icon: Icon,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-bold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 select-none";

  const sizeStyles = {
    sm: "text-xs px-3 py-1.5 rounded-lg gap-1.5 min-h-[32px]",
    md: "text-xs sm:text-sm px-4 py-2 rounded-xl gap-2 min-h-[40px]",
    lg: "text-sm sm:text-base px-5 py-2.5 rounded-xl gap-2.5 min-h-[44px]",
    icon: "p-2 rounded-xl min-w-[40px] min-h-[40px]",
  };

  const variantStyles = {
    primary:
      "bg-linear-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-md hover:shadow-cyan-500/20 active:scale-[0.98]",
    secondary:
      "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 active:scale-[0.98]",
    outline:
      "border border-slate-300 dark:border-slate-700 hover:border-cyan-500 text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 bg-transparent active:scale-[0.98]",
    ghost:
      "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98]",
    danger:
      "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 hover:bg-red-500/20 active:scale-[0.98]",
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${
        variantStyles[variant] || variantStyles.primary
      } ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      {children}
    </button>
  );
}
