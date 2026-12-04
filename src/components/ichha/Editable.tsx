import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminContext";

type EditableTextProps = {
  path: string;
  value: string;
  label?: string;
  multiline?: boolean;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
};

/**
 * Renders text normally for visitors.
 * In Admin Edit Mode, highlights the text and opens the text editor modal when clicked.
 */
export function EditableText({
  path,
  value,
  label,
  multiline = false,
  as: Tag = "span",
  className,
  children,
}: EditableTextProps) {
  const { isAdmin, openTextEditor } = useAdmin();
  const textClassName = cn(className, multiline && "whitespace-break-spaces");

  if (!isAdmin) {
    return <Tag className={textClassName}>{children ?? value}</Tag>;
  }

  return (
    <Tag
      role="button"
      tabIndex={0}
      title={`Edit ${label ?? path}`}
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        openTextEditor({
          label: label ?? path,
          path,
          value,
          multiline,
        });
      }}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.stopPropagation();
          e.preventDefault();
          openTextEditor({
            label: label ?? path,
            path,
            value,
            multiline,
          });
        }
      }}
      className={cn(
        textClassName,
        "cursor-pointer rounded-[2px] outline-1 outline-dashed outline-brass/70 outline-offset-2 transition-colors hover:bg-brass/15 hover:outline-brass-light",
      )}
    >
      {children ?? value}
    </Tag>
  );
}

type EditTriggerBadgeProps = {
  path: string;
  value: string;
  label: string;
  multiline?: boolean;
  className?: string;
};

/**
 * Companion edit button placed next to interactive controls (<button>, <a>, <summary>)
 * so editing doesn't trigger navigation or nest buttons inside buttons.
 */
export function EditBadge({ path, value, label, multiline = false, className }: EditTriggerBadgeProps) {
  const { isAdmin, openTextEditor } = useAdmin();
  if (!isAdmin) return null;

  return (
    <button
      type="button"
      aria-label={`Edit ${label}`}
      title={`Edit ${label}`}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        openTextEditor({ label, path, value, multiline });
      }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded border border-brass/70 bg-night/90 px-2 py-1 font-display text-[0.62rem] font-semibold tracking-[0.12em] text-brass-light shadow-sm transition-colors hover:border-brass-light hover:bg-brass hover:text-night",
        className,
      )}
    >
      ✎ EDIT
    </button>
  );
}

type ImageEditButtonProps = {
  label: string;
  urlPath: string;
  currentUrl: string;
  defaultUrl: string;
  className?: string;
};

/**
 * Floating button shown over images in Admin Mode to edit the image URL (and alt text).
 */
export function ImageEditButton({
  label,
  urlPath,
  currentUrl,
  defaultUrl,
  className,
}: ImageEditButtonProps) {
  const { isAdmin, data, openImageEditor } = useAdmin();
  if (!isAdmin) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        openImageEditor({
          label,
          urlPath,
          currentUrl,
          defaultUrl,
          gallerySlides: data.images.galleries[urlPath] ?? [],
          slideIntervalSeconds: data.images.slideIntervalSeconds || 5,
        });
      }}
      aria-label={`Manage image slides for ${label}`}
      className={cn(
        "z-20 inline-flex items-center gap-1.5 rounded border border-brass bg-night/90 px-3 py-1.5 font-display text-[0.65rem] font-semibold tracking-[0.16em] text-brass-light shadow-lg backdrop-blur-sm transition-colors hover:bg-brass hover:text-night",
        className,
      )}
    >
      ✎ IMAGE SLIDES
    </button>
  );
}
