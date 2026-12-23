const NODE_CLEARANCE = 48;

export function railConflict(node, candidateT, nodes) {
  const candidateDistance = candidateT * node.rail.length;
  for (const other of nodes) {
    if (other === node || other.railIndex !== node.railIndex || other.charge !== node.charge) continue;
    if (Math.abs(candidateDistance - other.t * node.rail.length) < NODE_CLEARANCE) return true;
  }
  return false;
}

export function moveNode(node, deltaPixels, nodes) {
  const candidate = Math.max(0, Math.min(1, node.t + deltaPixels / node.rail.length));
  if (railConflict(node, candidate, nodes)) return false;
  node.t = candidate;
  node.updatePosition();
  return true;
}

export function placeNode(node, candidateT, nodes) {
  const candidate = Math.max(0, Math.min(1, candidateT));
  if (railConflict(node, candidate, nodes)) return false;
  node.t = candidate;
  node.updatePosition();
  return true;
}

