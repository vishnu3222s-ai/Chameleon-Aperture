const NODE_CLEARANCE = 48;

export function nodesWouldConflict(node, candidateT, nodes, candidateCharge = node.charge) {
  const candidateDistance = candidateT * node.rail.length;
  const candidatePosition = node.rail.at(candidateT);
  for (const other of nodes) {
    if (other === node || other.charge !== candidateCharge) continue;
    const sameRailOverlap = other.railIndex === node.railIndex &&
      Math.abs(candidateDistance - other.t * node.rail.length) < NODE_CLEARANCE;
    const physicallyTouching = Math.hypot(candidatePosition.x - other.position.x, candidatePosition.y - other.position.y) < NODE_CLEARANCE;
    if (sameRailOverlap || physicallyTouching) return true;
  }
  return false;
}

export function railConflict(node, candidateT, nodes) {
  return nodesWouldConflict(node, candidateT, nodes);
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

