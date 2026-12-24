import { useRef, useState, type KeyboardEvent } from 'react'
import { tree as initialTree } from './data'
import { TreeItem, type TreeActions } from './TreeItem'
import { addChild, filterTree, removeNode, visibleRows } from './treeUtils'

export default function App() {
  const [tree, setTree] = useState(initialTree)
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set([initialTree.id]))
  const [creatingIn, setCreatingIn] = useState<string | null>(null)
  const [filter, setFilter] = useState('')
  const [lastFocused, setLastFocused] = useState(initialTree.id)
  const elements = useRef(new Map<string, HTMLElement>())

  const text = filter.trim().toLowerCase()
  const shown = text ? filterTree(tree, text) : tree
  // While filtering, everything is open. The real state stays untouched for later.
  const isOpen = (id: string) => !!text || openIds.has(id)
  const rows = shown ? visibleRows(shown, isOpen) : []
  const activeId = rows.some((row) => row.node.id === lastFocused) ? lastFocused : rows[0]?.node.id
  const focus = (id?: string) => id && elements.current.get(id)?.focus()

  function setOpen(id: string, open: boolean) {
    if (text) return
    const next = new Set(openIds)
    open ? next.add(id) : next.delete(id)
    setOpenIds(next)
  }

  const actions: TreeActions = {
    isOpen,
    toggle: (id) => setOpen(id, !isOpen(id)),
    activeId,
    onFocus: setLastFocused,
    register: (id, element) => void (element ? elements.current.set(id, element) : elements.current.delete(id)),
    creatingIn,
    startCreating(id) {
      setFilter('')
      setOpenIds(new Set(openIds).add(id))
      setCreatingIn(id)
    },
    create(folderId, name) {
      setTree(addChild(tree, folderId, { id: `${folderId}/${name}`, name }))
      setCreatingIn(null)
    },
    cancel: () => setCreatingIn(null),
    remove(id) {
      focus(rows.find((row) => row.node.id === id)?.parentId ?? undefined)
      setTree(removeNode(tree, id))
    },
  }

  function onKeyDown(event: KeyboardEvent) {
    // Fields and buttons inside the tree keep their own keys.
    const index = rows.findIndex((row) => elements.current.get(row.node.id) === event.target)
    const row = rows[index]
    if (!row) return
    const { node, parentId } = row
    const open = node.children && isOpen(node.id)

    if (event.key === 'ArrowDown') focus(rows[index + 1]?.node.id)
    else if (event.key === 'ArrowUp') focus(rows[index - 1]?.node.id)
    else if (event.key === 'Home') focus(rows[0]?.node.id)
    else if (event.key === 'End') focus(rows.at(-1)?.node.id)
    else if (event.key === 'ArrowRight' && node.children) {
      if (!open) setOpen(node.id, true)
      else if (rows[index + 1]?.parentId === node.id) focus(rows[index + 1]?.node.id)
    } else if (event.key === 'ArrowLeft') {
      if (open && !text) setOpen(node.id, false)
      else focus(parentId ?? undefined)
    } else if (event.key === 'Enter' && node.children) actions.toggle(node.id)
    else return
    event.preventDefault()
  }

  return (
    <main className="max-w-md p-6">
      <h1 className="mb-4 text-lg font-semibold">Editor</h1>
      <label className="mb-4 flex flex-col text-sm">
        Find file
        <input className="rounded border border-gray-400 px-2 py-1" value={filter} onChange={(event) => setFilter(event.target.value)} />
      </label>
      {!shown && <p>No files found</p>}
      <ul role="tree" aria-label="Files" onKeyDown={onKeyDown}>
        {shown && <TreeItem node={shown} isRoot actions={actions} />}
      </ul>
    </main>
  )
}
