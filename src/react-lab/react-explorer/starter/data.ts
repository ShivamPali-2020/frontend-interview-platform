/** Folders have `children`, files do not. */
export type TreeNode = { id: string; name: string; children?: TreeNode[] }

export const tree: TreeNode = {
  id: 'root',
  name: 'project',
  children: [
    { id: 'readme', name: 'README.md' },
    {
      id: 'src',
      name: 'src',
      children: [
        { id: 'main', name: 'main.tsx' },
        {
          id: 'components',
          name: 'components',
          children: [
            { id: 'button', name: 'Button.tsx' },
            { id: 'icons', name: 'icons', children: [{ id: 'heart', name: 'heart.svg' }, { id: 'arrow', name: 'arrow.svg' }] },
          ],
        },
      ],
    },
    { id: 'public', name: 'public', children: [{ id: 'favicon', name: 'favicon.svg' }] },
    { id: 'package', name: 'package.json' },
  ],
}
