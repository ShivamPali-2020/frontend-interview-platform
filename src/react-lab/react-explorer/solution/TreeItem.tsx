import type { TreeNode } from './data'
import { NewFile } from './NewFile'
import { sortedChildren } from './treeUtils'

export type TreeActions = {
  isOpen: (id: string) => boolean
  toggle: (id: string) => void
  activeId: string | undefined
  onFocus: (id: string) => void
  register: (id: string, element: HTMLElement | null) => void
  creatingIn: string | null
  startCreating: (folderId: string) => void
  create: (folderId: string, name: string) => void
  cancel: () => void
  remove: (id: string) => void
}

const action = 'px-1 text-gray-500 hover:text-black'

export function TreeItem({ node, isRoot = false, actions }: { node: TreeNode; isRoot?: boolean; actions: TreeActions }) {
  const isFolder = !!node.children
  const open = isFolder && actions.isOpen(node.id)

  return (
    <li
      ref={(element) => actions.register(node.id, element)}
      role="treeitem"
      aria-label={node.name}
      aria-expanded={isFolder ? open : undefined}
      tabIndex={node.id === actions.activeId ? 0 : -1}
      // Focus events travel up through every parent item, so react only to our own.
      onFocus={(event) => event.target === event.currentTarget && actions.onFocus(node.id)}
    >
      <div className="flex items-center gap-1 rounded hover:bg-gray-100">
        <span aria-hidden className="w-4">{isFolder && (open ? '▾' : '▸')}</span>
        <span className={`flex-1 ${isFolder ? 'cursor-pointer font-medium' : ''}`} onClick={() => isFolder && actions.toggle(node.id)}>{node.name}</span>
        {isFolder && <button className={action} aria-label={`New file in ${node.name}`} onClick={() => actions.startCreating(node.id)}>+</button>}
        {!isRoot && <button className={action} aria-label={`Delete ${node.name}`} onClick={() => actions.remove(node.id)}>×</button>}
      </div>
      {open && (
        <ul role="group" className="pl-4">
          {actions.creatingIn === node.id && (
            <NewFile
              taken={node.children!.map((child) => child.name.toLowerCase())}
              onCreate={(name) => actions.create(node.id, name)}
              onCancel={actions.cancel}
            />
          )}
          {sortedChildren(node).map((child) => <TreeItem key={child.id} node={child} actions={actions} />)}
        </ul>
      )}
    </li>
  )
}
