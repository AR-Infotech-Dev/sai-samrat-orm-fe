import React from 'react'
import { Check } from "lucide-react";
import { getAvatarColor, getInitials } from '@/utils/common';

const AssigneeRowTemplate = ({ item, isSelected, onClick, style }) => {

    const assignee = item.original || {};
    const initials = getInitials(assignee.name);
    const color = getAvatarColor(assignee.adminID || assignee.name);

    return (
        <div
            style={style}
            onClick={onClick}
            className={`cursor-pointer px-3 py-1.5 hover:bg-gray-50 flex items-center justify-between text-sm
                ${isSelected ? "bg-[var(--primary-50)]" : ""}
            `}>
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                {/* Avatar */}
                <span className="flex-shrink-0 flex items-center justify-center h-6 w-6 text-xs border rounded-full"
                    style={{
                        backgroundColor: `color-mix(in srgb, ${color} 15%, white)`,
                        borderColor: `color-mix(in srgb, ${color} 30%, white)`,
                        color,
                    }}
                >
                    {initials}
                </span>
                <div className="min-w-0">
                    <div className="font-medium text-gray-900 leading-4 truncate"> {assignee.name || "Unnamed Assignee"} </div>
                </div>
            </div>
            {isSelected && (
                <span className="ml-2 flex-shrink-0 flex items-center justify-center h-4 w-4 rounded-full bg-orange-500 text-white" >
                    <Check size={11} strokeWidth={3} />
                </span>
            )}
        </div>
    );
};

export default AssigneeRowTemplate







