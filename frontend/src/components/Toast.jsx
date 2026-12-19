
import React, { useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const Toast = ({ message, type = "success", onClose }) => {

    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            onClose();
        }, 3000);

        return () => clearTimeout(timer);
    }, [message, onClose]);

    const toastStyles = {
        success: "bg-green-50 border-green-500 text-green-800",
        error: "bg-red-50 border-red-500 text-red-800",
        warning: "bg-yellow-50 border-yellow-500 text-yellow-800",
        info: "bg-blue-50 border-blue-500 text-blue-800",
    };

    const icons = {
        success: <CheckCircle className="w-6 h-6 text-green-600" />,
        error: <XCircle className="w-6 h-6 text-red-600" />,
        warning: <AlertTriangle className="w-6 h-6 text-yellow-600" />,
        info: <Info className="w-6 h-6 text-blue-600" />,
    };

    if (!message) return null;

    return (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 p-4 rounded-xl border-l-4 shadow-lg animate-in slide-in-from-right duration-300 ${toastStyles[type]}`}>
            {icons[type]}

            <p className="text-sm font-medium">
                {message}
            </p>

            <button
                onClick={onClose}
                className="ml-3 hover:opacity-70"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
    );
};

export default Toast;
