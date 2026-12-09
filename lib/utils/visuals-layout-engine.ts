import ELK, { ElkNode, ElkExtendedEdge } from 'elkjs/lib/elk.bundled.js';
import { Node, Edge } from 'reactflow';
import { VISUALS_CONFIG } from '@/lib/config/visuals.config';

const elk = new ELK();

/**
 * Takes a set of React Flow nodes and edges (all at position {0,0})
 * and returns the same nodes with ELKjs-computed (x, y) positions.
 *
 * @param currentNodes  The current nodes from state, containing user-dragged positions.
 */
export async function computeLayout(
  nodes: Node[],
  edges: Edge[],
  direction: 'TB' | 'LR' = VISUALS_CONFIG.DEFAULT_LAYOUT_DIRECTION,
  currentNodes: Node[] = []
): Promise<Node[]> {
  // Safety: Ensure we have arrays and filter any accidental nulls/undefineds
  const safeNodes = (nodes || []).filter(Boolean);
  const safeEdges = (edges || []).filter(Boolean);
  const safeCurrentNodes = (currentNodes || []).filter(Boolean);

  if (safeNodes.length === 0) return safeNodes;

  const elkDirection = direction === 'TB' ? 'DOWN' : 'RIGHT';

  // Build ELK graph — every node needs an explicit width/height for spacing
  const elkGraph: ElkNode = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': elkDirection,
      'elk.spacing.nodeNode': String(VISUALS_CONFIG.NODE_SPACING.x),
      'elk.layered.spacing.nodeNodeBetweenLayers': String(VISUALS_CONFIG.NODE_SPACING.y),

      // ── Sequential Stability ──────────────────────────────────────────
      'org.eclipse.elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',

      // Crossing minimization is important for a clean tree
      'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',

      // 'NETWORK_SIMPLEX' is robust against various tree shapes
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',

      // ── Spine Layout Support (for Step edges and side-handles) ───────
      'elk.portConstraints': 'FIXED_SIDE',
      'elk.spacing.edgeEdge': '10',
      'elk.layered.spacing.edgeNodeBetweenLayers': '20',
    },
    children: safeNodes.map((node) => {
      const type = (node.type || 'prompt') as keyof typeof VISUALS_CONFIG.NODE_SIZES;
      const size = VISUALS_CONFIG.NODE_SIZES[type] || VISUALS_CONFIG.NODE_SIZES.prompt;

      const currentNode = safeCurrentNodes.find((n) => n.id === node.id);

      let width: number = size.width;
      let height: number = size.height;

      // ── Dynamic Tag Width Estimation ───────────────────────────────
      if (node.type === 'tag' && node.data?.label) {
        // approx 8px per character + 50px for icon/count/padding
        width = Math.max(90, node.data.label.length * 8 + 50);
      }

      const elkNode: any = {
        id: node.id,
        width,
        height,
      };

      // Hint ELK where the node was previously (optional but helps stability)
      if (currentNode && typeof currentNode.position.x === 'number') {
        elkNode.x = currentNode.position.x;
        elkNode.y = currentNode.position.y;
      }

      return elkNode;
    }),
    edges: safeEdges.map((edge) => ({
      id: edge.id,
      sources: [edge.source],
      targets: [edge.target],
    })) as ElkExtendedEdge[],
  };

  try {
    const layouted = await elk.layout(elkGraph);

    // Map computed positions back onto the React Flow nodes
    const finalNodes = safeNodes.map((node) => {
      const elkNode = layouted.children?.find((n) => n.id === node.id);
      
      if (!elkNode || typeof elkNode.x !== 'number' || typeof elkNode.y !== 'number') {
        return node;
      }

      return {
        ...node,
        position: { x: elkNode.x, y: elkNode.y },
      };
    });

    // ─── Post-Layout Compression for Tags ─────────────────────────────
    // Since tags are leaf nodes in a vertical chain, we can tightly pack them 
    // without affecting the rest of the hierarchical tree.
    const COMPRESSED_TAG_GAP = 20; // Tight gap for the list
    
    // Group tags by their parent node
    const tagGroups = new Map<string, { type: 'prompt' | 'category', parentId: string, tags: Node[] }>();
    
    finalNodes.forEach(n => {
      if (n.type === 'tag') {
        const parentId = n.data?.parentId;
        const parentType = n.data?.parentType;
        
        if (parentId && parentType) {
          const groupKey = `${parentType}-${parentId}`;
          if (!tagGroups.has(groupKey)) {
            tagGroups.set(groupKey, { type: parentType, parentId, tags: [] });
          }
          tagGroups.get(groupKey)!.tags.push(n);
        }
      }
    });

    tagGroups.forEach(({ type, parentId, tags }) => {
      // Sort tags by their ELK-assigned Y to maintain the original order
      tags.sort((a, b) => a.position.y - b.position.y);
      
      // Find the parent node to get the starting anchor
      const parentNodeId = type === 'category' ? `cat-${parentId}` : `pmt-${parentId}`;
      const parentNode = finalNodes.find(n => n.id === parentNodeId);
      if (!parentNode) return;

      const parentHeight = type === 'category' 
        ? VISUALS_CONFIG.NODE_SIZES.category.height 
        : VISUALS_CONFIG.NODE_SIZES.prompt.height;

      // The first tag starts below the full parent height to avoid overlap
      let currentY = parentNode.position.y + parentHeight + 55;
      
      tags.forEach((tag) => {
        tag.position.y = currentY;
        // Ensure left-alignment is perfectly consistent for the spine
        tag.position.x = parentNode.position.x - 20; 
        
        currentY += VISUALS_CONFIG.NODE_SIZES.tag.height + COMPRESSED_TAG_GAP;
      });
    });

    return finalNodes;
  } catch (error) {
    console.error('ELK Layout Error:', error);
    return safeNodes;
  }
}
