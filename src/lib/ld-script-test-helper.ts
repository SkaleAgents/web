type Node = { props?: { children?: unknown; dangerouslySetInnerHTML?: { __html: string }; type?: string } };

/** Collect the parsed application/ld+json bodies from a rendered React element tree. */
export function ldScripts(root: unknown): unknown[] {
  const found: unknown[] = [];
  const visit = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    const props = (node as Node).props;
    if (!props) return;
    if (props.dangerouslySetInnerHTML) found.push(JSON.parse(props.dangerouslySetInnerHTML.__html));
    visit(props.children);
  };
  visit(root);
  return found;
}
