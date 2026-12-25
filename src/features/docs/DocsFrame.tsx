import { useLiveQuery } from 'dexie-react-hooks'
import { getReadDocs, markDoc } from '@/lib/db'
import { docTitle, docUrl } from './docs'

/** A live page of the official documentation. Day or night follows from the `color-scheme` of this site. */
export function DocsFrame({ path }: { path: string }) {
  const page = path.split('#')[0]!
  const read = useLiveQuery(getReadDocs)?.some((doc) => doc.path === page)
  return (
    <div className="sheet flex min-h-0 flex-1 flex-col overflow-hidden">
      <iframe key={path} src={docUrl(path)} title={`Documentation: ${docTitle(path)}`} className="min-h-0 flex-1 max-lg:min-h-[75vh]" />
      <div className="flex items-center gap-3 border-t-[1.5px] border-line px-4 py-2 text-sm">
        <a href={docUrl(path)} target="_blank" rel="noreferrer" className="mr-auto font-semibold text-muted underline hover:text-ink">Open in a new tab</a>
        <button className="btn" onClick={() => markDoc(page, !read)}>{read ? 'Read. Mark as unread' : 'Mark as read'}</button>
      </div>
    </div>
  )
}
