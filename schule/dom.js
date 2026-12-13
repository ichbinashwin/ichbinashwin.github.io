export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function link(href, className, text) {
  const node = element('a', className, text);
  node.href = href;
  return node;
}
