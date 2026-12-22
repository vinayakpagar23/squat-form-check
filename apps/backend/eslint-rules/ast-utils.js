const keyName = (property) => {
  if (property.type !== 'Property' || property.computed) return undefined;
  if (property.key.type === 'Identifier') return property.key.name;
  if (property.key.type === 'Literal') return String(property.key.value);
  return undefined;
};

export const findProperty = (node, name) =>
  node?.type === 'ObjectExpression'
    ? node.properties.find((property) => keyName(property) === name)
    : undefined;

export const hasProperty = (node, name) => findProperty(node, name) !== undefined;

export const stringValue = (node) => {
  if (node?.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node?.type === 'TemplateLiteral' && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined;
  }
  return undefined;
};

export const calledMethod = (node) =>
  node.callee.type === 'MemberExpression' &&
  !node.callee.computed &&
  node.callee.property.type === 'Identifier'
    ? node.callee.property.name
    : undefined;
