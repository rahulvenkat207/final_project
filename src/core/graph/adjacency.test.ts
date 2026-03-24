import { describe, it, expect } from 'vitest';
import { buildAdjacencyList, wouldCreateCycle, topologicalSort, findCyclePath } from './adjacency';
import { WorkflowNode, Edge } from '../types';

describe('Graph Adjacency Utilities', () => {

  const nodes: WorkflowNode[] = [
    { id: 'n1', type: 'audience', position: { x: 0, y: 0 }, status: 'CONFIGURED', createdAt: 0, params: { segmentName: 'All' } },
    { id: 'n2', type: 'wait', position: { x: 0, y: 0 }, status: 'CONFIGURED', createdAt: 0, params: { duration: 1, unit: 'days' } },
    { id: 'n3', type: 'action', position: { x: 0, y: 0 }, status: 'CONFIGURED', createdAt: 0, params: { channel: 'email', templateId: 't1' } },
    { id: 'n4', type: 'end', position: { x: 0, y: 0 }, status: 'CONFIGURED', createdAt: 0, params: {} }
  ];

  it('buildAdjacencyList should map edges correctly', () => {
    const edges: Edge[] = [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n1', target: 'n3' }
    ];
    const list = buildAdjacencyList(edges);
    expect(list.get('n1')).toEqual(['n2', 'n3']);
    expect(list.get('n2')).toBeUndefined();
  });

  it('wouldCreateCycle should identify a potential cycle', () => {
    const edges: Edge[] = [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' }
    ];
    // Adding n3 -> n1 creates cycle n1 -> n2 -> n3 -> n1
    expect(wouldCreateCycle('n3', 'n1', edges)).toBe(true);
    // Adding n1 -> n3 does not create cycle
    expect(wouldCreateCycle('n1', 'n3', edges)).toBe(false);
  });

  it('topologicalSort should sort a DAG', () => {
    const edges: Edge[] = [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n4' }
    ];
    const sorted = topologicalSort(nodes, edges);
    expect(sorted).toEqual(['n1', 'n2', 'n3', 'n4']);
  });

  it('topologicalSort should return null for cyclic graph', () => {
    const edges: Edge[] = [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n1' } // cycle!
    ];
    const sorted = topologicalSort(nodes, edges);
    expect(sorted).toBeNull();
  });

  it('findCyclePath should trace the exact loop nodes', () => {
    const edges: Edge[] = [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n1' },
      { id: 'e4', source: 'n3', target: 'n4' }
    ];
    const cycle = findCyclePath(nodes, edges);
    expect(cycle).not.toBeNull();
    // Path could start from n1, n2, or n3 depending on iteration order,
    // but should contain all three in order.
    expect(cycle).toContain('n1');
    expect(cycle).toContain('n2');
    expect(cycle).toContain('n3');
    expect(cycle?.length).toBe(3);
  });
});
