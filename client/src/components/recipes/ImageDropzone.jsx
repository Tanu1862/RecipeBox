import { useCallback, useEffect, useMemo } from "react";
import { useDropzone } from "react-dropzone";
import { FiImage, FiX } from "react-icons/fi";
import { toast } from "react-toastify";

const accept = { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] };
function LocalImagePreview({ file, onRemove }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <div className="image-preview"><img src={url} alt={file.name} /><button type="button" aria-label={`Remove ${file.name}`} onClick={onRemove}><FiX /></button></div>;
}
export default function ImageDropzone({ files, onChange, multiple = false, maxFiles = 1, existing = [], onRemoveExisting, label }) {
  const onDrop = useCallback((accepted, rejected) => {
    rejected.forEach(({ errors }) => toast.error(errors[0]?.code === "file-too-large" ? "Each image must be 5 MB or smaller" : "Use JPEG, PNG, or WebP images"));
    const next = multiple ? [...files, ...accepted].slice(0, maxFiles - existing.length) : accepted.slice(0, 1);
    onChange(next);
  }, [existing.length, files, maxFiles, multiple, onChange]);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept, maxSize: 5 * 1024 * 1024, multiple, maxFiles: multiple ? maxFiles : 1, disabled: multiple && files.length + existing.length >= maxFiles });
  return <div><div {...getRootProps({ className: `dropzone ${isDragActive ? "active" : ""}` })}><input {...getInputProps()} /><FiImage /><strong>{label}</strong><span>Drag images here or tap to browse · JPEG, PNG, WebP · 5 MB max</span></div><div className="image-previews">{existing.map((image, index) => <div className="image-preview" key={image.publicId || image.url}><img src={image.url} alt="Existing recipe" /><button type="button" aria-label="Remove image" onClick={() => onRemoveExisting(index)}><FiX /></button></div>)}{files.map((file, index) => <LocalImagePreview key={`${file.name}-${file.lastModified}`} file={file} onRemove={() => onChange(files.filter((_, itemIndex) => itemIndex !== index))} />)}</div></div>;
}
