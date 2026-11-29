import React, { useState, useEffect, useRef } from 'react';
import { Edit2, Check, X } from 'lucide-react';

interface EditableTextProps {
  value: string;
  onSave: (newValue: string) => void;
  isEditMode?: boolean;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  multiline?: boolean;
  tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  titleTip?: string;
}

export const EditableText: React.FC<EditableTextProps> = ({
  value,
  onSave,
  isEditMode = false,
  className = '',
  inputClassName = '',
  placeholder = '请输入文字...',
  multiline = false,
  tag = 'span',
  titleTip = '点击直接修改标题/文案',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleStartEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDraft(value);
    setIsEditing(true);
  };

  const handleSave = (e?: React.SyntheticEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const trimmed = draft.trim();
    if (trimmed !== '') {
      onSave(trimmed);
    } else {
      setDraft(value);
    }
    setIsEditing(false);
  };

  const handleCancel = (e?: React.SyntheticEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setDraft(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <span
        className="inline-flex items-center gap-1.5 z-20"
        onClick={(e) => e.stopPropagation()}
      >
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            className={`px-2 py-1 text-sm bg-stone-900 text-white border-2 border-amber-400 rounded-md focus:outline-hidden shadow-lg min-w-[200px] max-w-full ${inputClassName}`}
            placeholder={placeholder}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`px-2 py-1 text-sm bg-stone-900 text-white border-2 border-amber-400 rounded-md focus:outline-hidden shadow-lg min-w-[160px] max-w-full ${inputClassName}`}
            placeholder={placeholder}
          />
        )}
        <button
          type="button"
          onClick={handleSave}
          title="保存修改"
          className="p-1.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 rounded-md shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>
        <button
          type="button"
          onClick={handleCancel}
          title="取消"
          className="p-1.5 bg-stone-700 hover:bg-stone-600 text-stone-300 rounded-md transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </span>
    );
  }

  const Tag = tag;

  return (
    <span
      className={`inline-flex items-center group/edit relative ${
        isEditMode
          ? 'cursor-pointer ring-1 ring-amber-400/50 hover:ring-2 hover:ring-amber-400 rounded-sm px-1 py-0.5 bg-amber-400/10'
          : ''
      }`}
      onClick={isEditMode ? handleStartEdit : undefined}
      title={isEditMode ? titleTip : undefined}
    >
      <Tag className={className}>{value || placeholder}</Tag>

      {/* 当处于编辑模式，或者鼠标悬停时展示小编辑铅笔 */}
      {isEditMode ? (
        <button
          type="button"
          onClick={handleStartEdit}
          title={titleTip}
          className="ml-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded-sm shadow-2xs transition-colors cursor-pointer shrink-0 select-none"
        >
          <Edit2 className="w-2.5 h-2.5" />
          <span>修改</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleStartEdit}
          title={titleTip}
          className="opacity-0 group-hover/edit:opacity-100 ml-1.5 p-1 text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-sm transition-all cursor-pointer shrink-0"
        >
          <Edit2 className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
