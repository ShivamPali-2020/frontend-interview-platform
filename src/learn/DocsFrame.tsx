import { useLiveQuery } from 'dexie-react-hooks'
import { getReadDocs, markDoc } from '../db'
import { docTitle, docUrl } from './docs'

/** A live page of the official documentation. A dark `color-scheme` makes the site choose its dark theme. */
export function DocsFrame({ path }: { path: string }) {
  const page = path.split('#')[0]!
  const read = useLiveQuery(getReadDocs)?.some((doc) => doc.path === page)
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <iframe key={path} src={docUrl(path)} title={`Documentation: ${docTitle(path)}`} className="min-h-0 flex-1 max-lg:min-h-[75vh]" style={{ colorScheme: 'dark' }} />
      <div className="flex items-center gap-3 border-t border-line bg-panel px-4 py-2 text-sm">
        <a href={docUrl(path)} target="_blank" rel="noreferrer" className="mr-auto text-muted underline hover:text-ink">Open in a new tab</a>
        <button className="btn" onClick={() => markDoc(page, !read)}>{read ? 'Read. Mark as unread' : 'Mark as read'}</button>
      </div>
    </div>
  )
}
