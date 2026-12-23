import { toast } from "react-toastify";
import { useRef } from "react";
import { Upload, Paperclip, X, Eye, } from "lucide-react";
import { API_SERVER_URL } from "@/api/config";
import ActionButton from "@/components/ui/ActionButton";
import { removeTaskAttachment } from "../data/taskForm.service";

const getAttachmentLogos = (attachment) => {
    const extension = attachment.original_name?.split(".").pop()?.toLowerCase();
    switch (extension) {
        case "pdf":
            return "/assets/images/pdf.png";
        case "xls":
        case "xlsx":
            return "/assets/images/excel.png";
        case "doc":
        case "docx":
            return "/assets/images/doc.png";
        case "ppt":
        case "pptx":
            return "/assets/images/ppt.png";
        case "png":
        case "jpg":
        case "jpeg":
            return `${API_SERVER_URL}${attachment.file_path}`;
        default:
            return null;
    }
};
const AttachmentIcon = ({ attachment, handleRemoveFile = () => { } }) => {
    return (
        <div
            key={attachment.attachment_id}
            className="group rounded-md border border-slate-200 bg-white p-1 h-16 w-16 relative transition-all hover:border-orange-400 hover:ring-2 hover:ring-orange-400/30 hover:bg-orange-100">
            <img src={getAttachmentLogos(attachment)}
                alt={attachment.original_name}
                className="h-full w-full object-contain transition-opacity duration-200 group-hover:opacity-30"
            />

            <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <a href={`${API_SERVER_URL}${attachment.file_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Preview"
                    className="text-black-900 hover:text-green-500"
                >
                    <Eye size={18} />
                </a>

                <button type="button"
                    onClick={() => handleRemoveFile(attachment)}
                    className="border-0 text-black-900 hover:text-red-500 focus:outline-none"
                    title="Remove attachment"
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    )
}

const TaskAttachments = ({ selectedFiles = [], setSelectedFiles, attachments = [], setAttachments, }) => {
    const fileInputRef = useRef(null);
    const handleFileChange = (event) => {
        const newFiles = Array.from(event.target.files || []);
        setSelectedFiles((prev) => [...prev, ...newFiles]);
        event.target.value = "";
    };

    const handleRemoveFile = async (file, index = null) => {
        try {
            if (file.attachment_id) {
                await removeTaskAttachment(file.attachment_id);
                setAttachments((prev) =>
                    prev.filter(
                        (item) => item.attachment_id !== file.attachment_id
                    )
                );
                toast.success("Attachment removed successfully");
            } else {
                setSelectedFiles((prev) =>
                    prev.filter((_, i) => i !== index)
                );
            }
        } catch (error) {
            toast.error("Unable to remove attachment");
        }
    };

    return (
        <div className="mt-0 mb-1">
            <label className="mb-0.5 block text-xs  text-gray-700"> Attachments </label>
            <input ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xlsx,.xls"
                className="hidden"
                onChange={handleFileChange}
            />
            <div className="w-full rounded-sm border border-gray-300 bg-white p-1 transition-all focus-within:outline-none focus-within:ring-2 focus-within:ring-purple-100 focus-within:ring-offset-0.9 disabled:cursor-not-allowed disabled:opacity-70 border-gray-50 text-gray-600">
                <button type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-1 rounded-sm p-1 text-sm text-slate-600 outline-none focus-visible:outline-none hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Upload size={22} className="py-0.5 text-slate-700" />
                    <span className="font-medium text-gray-600"> Click to upload files </span>
                    <span className="text-xs font-normal text-gray-400"> PDF, Images, Word and Excel files </span>
                </button>
            </div>

            {attachments.length > 0 && (
                <div className="mt-2 space-y-1 flex flex-wrap gap-2 mb-1" >
                    {attachments.map((attachment) => (
                        <AttachmentIcon attachment={attachment} handleRemoveFile={handleRemoveFile} />
                    ))}
                </div>
            )}

            {selectedFiles.length > 0 && (
                <div className="mt-1 space-y-1">
                    {selectedFiles.map((file, index) => (
                        <div
                            key={`${file.name}-${index}`}
                            className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-1"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <Paperclip size={12} className="shrink-0 text-blue-500" />
                                <span className="truncate text-xs text-slate-600"> {file.name} </span>
                            </div>
                            <ActionButton
                                type="button"
                                variant="iconSubtle"
                                onClick={() => handleRemoveFile(file, index)}
                                className="ml-2 text-slate-400 hover:text-red-400"
                            >
                                <X size={12} />
                            </ActionButton>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TaskAttachments;
