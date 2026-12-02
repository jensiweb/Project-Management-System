const StatCard = ({
    icon: Icon,
    iconBg = "bg-[#044434]",
    label,
    value,
    className = "",
}) => {
    return (
        <div
            className={`bg-white rounded-2xl p-4 lg:p-5 border border-emerald-50 shadow-sm relative overflow-hidden flex flex-col justify-between group hover:shadow-md transition-shadow ${className}`}
        >
            <div className="flex items-center gap-3">
                <div
                    className={`w-10 lg:w-11 h-10 lg:h-11 rounded-full ${iconBg} text-white flex items-center justify-center shrink-0 shadow-sm`}
                >
                    <Icon className="w-4 lg:w-5 h-4 lg:h-5" />
                </div>
                <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block truncate">
                        {label}
                    </span>
                    <span className="text-2xl lg:text-3xl font-extrabold text-gray-900 leading-none">
                        {value}
                    </span>
                </div>
            </div>
            {/* Decorative wavy curved background accent */}
            <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-emerald-50 rounded-full opacity-60 pointer-events-none" />
        </div>
    );
};

export default StatCard;
