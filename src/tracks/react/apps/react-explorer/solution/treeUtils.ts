import type { TreeNode } from './data'

export type Row = { node: TreeNode; parentId: string | null }

/** Copies only the folders on the way to `folderId`. */
export function addChild(node: TreeNode, folderId: string, child: TreeNode): TreeNode {
  if (!node.children) return node
  if (node.id === folderId) return { ...node, children: [...node.children, child] }
  return mapChildren(node, (n) => addChild(n, folderId, child))
}

export function removeNode(node: TreeNode, id: string): TreeNode {
  if (!node.children) return node
  if (node.children.some((child) => child.id === id)) {
    return { ...node, children: node.children.filter((child) => child.id !== id) }
  }
  return mapChildren(node, (n) => removeNode(n, id))
}

function mapChildren(node: TreeNode, change: (child: TreeNode) => TreeNode): TreeNode {
  const children = node.children!.map(change)
  return children.some((child, i) => child !== node.children![i]) ? { ...node, children } : node
}

const collator = new Intl.Collator('en', { sensitivity: 'base' })
export const sortedChildren = (node: TreeNode) =>
  [...(node.children ?? [])].sort((a, b) => Number(!a.children) - Number(!b.children) || collator.compare(a.name, b.name))

/** The part of the tree that leads to matching files, or null. */
export function filterTree(node: TreeNode, text: string): TreeNode | null {
  if (!node.children) return node.name.toLowerCase().includes(text) ? node : null
  const children = node.children.map((child) => filterTree(child, text)).filter((child) => child !== null)
  return children.length ? { ...node, children } : null
}

/** Everything that can be seen, from top to bottom. */
export function visibleRows(node: TreeNode, isOpen: (id: string) => boolean, parentId: string | null = null): Row[] {
  const children = node.children && isOpen(node.id) ? sortedChildren(node) : []
  return [{ node, parentId }, ...children.flatMap((child) => visibleRows(child, isOpen, node.id))]
}
