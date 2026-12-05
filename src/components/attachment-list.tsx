import type { Attachment } from "@/lib/types";
import { ArrowDown, Paperclip } from "@/components/icons";

function formatSize(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

/** AttachmentList + tombol unduh (FR-02). */
export function AttachmentList({ attachments }: { attachments: Attachment[] }) {
  if (!attachments.length) return <p className="text-sm text-ink-soft">Tidak ada amplop bukti.</p>;
  return (
    <ul className="space-y-2">
      {attachments.map((a) => (
        <li key={a.id} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-ink/10 bg-paper p-3">
          <div className="min-w-0">
            <p className="truncate font-mono text-sm font-bold text-ink"><span className="inline-flex items-center gap-1"><Paperclip size={13} /> {a.filename}</span></p>
            <p className="text-xs text-ink-soft">
              {a.contentType} · {formatSize(a.size)}
            </p>
          </div>
          <a
            href={a.url}
            download={a.filename}
            className="shrink-0 rounded-xl border-2 border-ink/20 bg-sky px-3 py-1.5 text-sm font-bold text-ink shadow-chunky-sm hover:opacity-90"
          >
            Buka amplop <ArrowDown size={14} className="inline" />
          </a>
        </li>
      ))}
    </ul>
  );
}
