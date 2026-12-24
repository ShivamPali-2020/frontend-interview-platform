import { tree } from './data'

export default function App() {
  return (
    <main className="max-w-md p-6">
      <h1 className="mb-4 text-lg font-semibold">Editor</h1>
      <ul role="tree" aria-label="Files">
        {/* TODO: files and folders, at any depth */}
        <li role="treeitem" aria-label={tree.name}>
          <span>{tree.name}</span>
        </li>
      </ul>
    </main>
  )
}
