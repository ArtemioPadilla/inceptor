const appPath =
  /^\/(?:docs|es|looks|blocks|gallery|demos|showcase|blog|how-it-works|contact|login)(?:[/?#]|$)/;

export function rehypeSiteLinks({ base = '/' } = {}) {
  const prefix = base.replace(/\/$/, '');
  function visit(node) {
    const href = node.tagName === 'a' && node.properties?.href;
    if (
      prefix &&
      typeof href === 'string' &&
      appPath.test(href) &&
      !href.startsWith(prefix + '/')
    ) {
      node.properties.href = prefix + href;
    }
    for (const child of node.children ?? []) visit(child);
    if (node.tagName === 'table') {
      const table = { ...node };
      Object.assign(node, {
        tagName: 'div',
        properties: {
          className: ['docs-table-scroll'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: 'Scrollable table',
        },
        children: [table],
      });
    }
  }
  return visit;
}
