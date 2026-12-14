'use client';

import { useRef, useState } from 'react';
import { CloudUpload } from 'lucide-react';
import Button from './Button';
import Icon from './Icon';

const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/**
 * FileDrop — one file, picked with a button or dropped on the zone; once chosen it shows as a row
 * (type tile · name · size · remove). Checking type and size stays with the caller (`onFile`).
 *
 *   <Field label="Tangkapan skrin" group hint="…" error={err} errorLive>
 *     <FileDrop file={file} onFile={pick} onRemove={remove} accept=".jpg,.png,.pdf" formats="jpg, png, pdf · maksimum 10MB" />
 *   </Field>
 *
 * Inside a `group` Field the hidden input takes the field's label and hint.
 */
export default function FileDrop({
  file,
  onFile,
  onRemove,
  accept,
  title = 'Pilih fail atau seret ke sini.',
  formats,
  pickLabel = 'Pilih fail',
  removeLabel = 'Buang',
  icon = CloudUpload,
  className = '',
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  id,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const remove = () => {
    if (inputRef.current) inputRef.current.value = '';
    onRemove?.();
  };

  if (file) {
    return (
      <div className={`ui-file ${className}`.trim()}>
        <span className="ui-file__type" aria-hidden="true">
          {file.type === 'application/pdf' ? 'PDF' : 'IMG'}
        </span>
        <div className="ui-file__meta">
          <strong>{file.name}</strong>
          <span>{formatSize(file.size)}</span>
        </div>
        <Button variant="outline" size="sm" onClick={remove} aria-label={`${removeLabel} fail ${file.name}`}>
          {removeLabel}
        </Button>
      </div>
    );
  }

  return (
    <div
      className={`ui-file-drop${dragging ? ' is-dragging' : ''} ${className}`.trim()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        onFile?.(e.dataTransfer.files?.[0]);
      }}
    >
      <Icon icon={icon} size="display" />
      <strong>{title}</strong>
      {formats && <span>{formats}</span>}
      <label className="ui-btn ui-btn--outline ui-btn--sm ui-file-drop__pick">
        {pickLabel}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          onChange={(e) => onFile?.(e.target.files?.[0])}
        />
      </label>
    </div>
  );
}
