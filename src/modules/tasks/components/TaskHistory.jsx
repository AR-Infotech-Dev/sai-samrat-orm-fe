import React, { useEffect, useState } from "react";
import { CheckCircle2, UserRound, Paperclip, PlusCircle, CircleX, FileText, Link2, FileSpreadsheet, FileImage, File, X } from "lucide-react";
import { makeRequest } from "../../../api/httpClient";
import { formatRelativeTime } from "../../../utils/common";
import { API_SERVER_URL } from "@/api/config";

// =====================================================
// ITEM
// =====================================================
function TimelineItem({ item, last }) {
    const config = getConfig(item);

    return (
        <div className="relative flex gap-4">
            {!last && <div className="absolute left-3 top-8 bottom-0 w-px bg-slate-200" />}

            <div className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${config.circle}`}>
                <config.icon size={16} className={config.iconColor} />
            </div>

            <div className="min-w-0 flex-1 pb-4">
                <div className="mb-1 flex items-start justify-between gap-3">
                    <h4 className="text-[13px] font-semibold text-slate-600">
                        {item.changed_by_name || "System"}
                    </h4>

                    <span className="text-xs text-slate-400 whitespace-nowrap">
                        {formatRelativeTime(item.created_date)}
                    </span>
                </div>

                <div className="rounded-md border-l-4 border-l-orange-300 bg-[#fffbf869] px-4 py-3 text-sm text-slate-600 leading-6 shadow-xs">
                    {getMessage(item)}
                </div>
            </div>
        </div>
    );
}

// =====================================================
// CONFIG
// =====================================================
function getConfig(item) {
    if (item.action_type === "created") {
        return {
            icon: PlusCircle,
            circle: "border-orange-200 bg-orange-50",
            iconColor: "text-orange-500",
        };
    }

    if (item.action_type === "reassigned") {
        return {
            icon: UserRound,
            circle: "border-blue-200 bg-blue-50",
            iconColor: "text-blue-500",
        };
    }

    if (item.action_type === "attachment") {
        const isRemoved = item.old_value && !item.new_value;

        return {
            icon: isRemoved ? CircleX : Paperclip,
            circle: isRemoved
                ? "border-red-200 bg-red-50"
                : "border-orange-200 bg-orange-50",
            iconColor: isRemoved
                ? "text-red-400"
                : "text-orange-400",
        };
    }


    return {
        icon: CheckCircle2,
        circle: "border-emerald-200 bg-emerald-50",
        iconColor: "text-emerald-500",
    };
}

// =====================================================
// MESSAGE
// =====================================================
function formatFileSize(bytes) {
    if (!bytes) return "0 KB";

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getAttachmentIcon(fileName) {
    const extension = fileName?.split(".").pop()?.toLowerCase();

    switch (extension) {
        case "pdf":
            return {
                icon: FileText,
                color: "text-orange-400",
                bg: "bg-orange-50",
            };

        case "xls":
        case "xlsx":
        case "csv":
            return {
                icon: FileSpreadsheet,
                color: "text-green-600",
                bg: "bg-green-50",
            };

        case "doc":
        case "docx":
            return {
                icon: FileText,
                color: "text-blue-500",
                bg: "bg-blue-50",
            };

        case "png":
        case "jpg":
        case "jpeg":
        case "gif":
        case "webp":
            return {
                icon: FileImage,
                color: "text-purple-500",
                bg: "bg-purple-50",
            };

        default:
            return {
                icon: File,
                color: "text-slate-500",
                bg: "bg-slate-50",
            };
    }
}

function getMessage(item) {
    if (item.action_type === "created") {
        return item.comment || "New task created.";
    }

    if (item.action_type === "reassigned") {
        return (
            <>
                Task assigned to{" "}
                <span className="font-semibold text-slate-800">
                    {item.new_label}
                </span>{" "}
                {item.comment &&
                    <>
                        <span>
                            Because
                        </span>{" "}
                        <span className="font-semibold text-amber-800">
                            {item.comment}
                        </span>
                    </>
                }
            </>
        );
    }


    if (item.action_type === "attachment") {
        const isRemoved = item.old_value && !item.new_value;

        const fileName = item.attachment_name || (isRemoved ? item.old_value : item.new_value) || "File";

        const fileConfig = getAttachmentIcon(fileName);
        const AttachmentIcon = fileConfig.icon;

        return (
            <div className="space-y-1">
                <p className="text-sm leading-6 text-slate-600"> Attachment {isRemoved ? "removed" : "added"} </p>
                <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white p-2">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${isRemoved ? "bg-red-50" : fileConfig.bg}`}>
                        <AttachmentIcon
                            size={18}
                            className={isRemoved ? "text-red-400" : fileConfig.color}
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-700"> {fileName} </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                            {item.file_size
                                ? formatFileSize(item.file_size)
                                : isRemoved ? "Removed" : "Attachment"}
                        </p>
                    </div>

                    {!isRemoved && item.file_path && (
                        <a
                            href={`${API_SERVER_URL}${item.file_path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View attachment"
                            className="flex h-6 w-6 shrink-0 items-center justify-center text-slate-400 transition hover:bg-orange-50 hover:text-orange-500"
                        >
                            <Link2 size={16} />
                        </a>
                    )}

                    {isRemoved && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center text-slate-400">
                            <X size={14} />
                        </span>
                    )}
                </div>
            </div>
        );
    }

    if (item.action_type === "updated") {
        return (
            <>
                {labelText(item.field_name)} changed from{" "} <span className="font-semibold text-slate-800" dangerouslySetInnerHTML={{ __html: item.old_label || item.old_value }} ></span>{" "} to {" "} <span className="font-semibold text-blue-600" dangerouslySetInnerHTML={{ __html: item.new_label || item.new_value }}></span>
            </>
        );
    }

    return item.comment || "Updated";
}

function labelText(field) {
    const labels = {
        task_status: "Status",
        task_priority: "Priority",
        due_date: "Due date",
        description: "Description",
    };

    return labels[field] || field;
}

// =====================================================
// MAIN
// =====================================================
function TaskHistory({ task_id }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const getHistory = async () => {
            if (!task_id) return setHistory([]);

            try {
                setLoading(true);

                const res = await makeRequest("tasks/history", {
                    method: "POST",
                    body: { task_id },
                });

                setHistory(res?.success ? res.data || [] : []);
            } catch {
                setHistory([]);
            } finally {
                setLoading(false);
            }
        };

        getHistory();
    }, [task_id]);

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center text-slate-500"> Loading... </div>
        );
    }

    if (!history.length) {
        return (
            <div className="flex h-full items-center justify-center text-slate-500"> No History Present </div>
        );
    }

    return (
        <div className="space-y-1">
            {history.map((item, index) => (
                <TimelineItem
                    key={item.history_id || index}
                    item={item}
                    last={index === history.length - 1}
                />
            ))}
        </div>
    );
}

export default TaskHistory;