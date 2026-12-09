'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

import CategoryNode from './nodes/CategoryNode';
import SubcategoryNode from './nodes/SubcategoryNode';
import PromptNode from './nodes/PromptNode';
import TagNode from './nodes/TagNode';
import RootNode from './nodes/RootNode';
import VisualsToolbar from './VisualsToolbar';

import { useVisuals } from '@/lib/contexts/VisualsContext';
import { computeLayout } from '@/lib/utils/visuals-layout-engine';
import { VISUALS_CONFIG } from '@/lib/config/visuals.config';
import {
  CategoryNodeData,
  PromptCategoriesFilterState,
  SubcategoryNodeData,
  PromptNodeData,
  TagNodeData,
} from '@/lib/types/visuals.types';
import { Category } from '@/lib/types/category.types';
import { Prompt } from '@/lib/types/prompt.types';

// ─── Register custom node types with React Flow ────────────────────────────
const nodeTypes = {
  root: RootNode,
  category: CategoryNode,
  subcategory: SubcategoryNode,
  prompt: PromptNode,
  tag: TagNode,
};

// ─── Edge style ────────────────────────────────────────────────────────────
const edgeDefaults = {
  style: { strokeWidth: 1.5, stroke: '#806eb5' },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#806eb5', width: 14, height: 14 },
  animated: false,
};

// ─── Helpers ───────────────────────────────────────────────────────────────

/** Count how many prompts belong to a given subcategoryId */
function countPromptsForSubcategory(prompts: Prompt[], subId: string): number {
  return prompts.filter((p) => p.subCategoryId === subId).length;
}

/** Count how many prompts belong to a given categoryId (all subcategories included) */
function countPromptsForCategory(prompts: Prompt[], catId: string): number {
  return prompts.filter((p) => p.categoryId === catId).length;
}

// ─── Main Component ────────────────────────────────────────────────────────

interface PromptCategoriesFlowProps {
  filters?: PromptCategoriesFilterState;
  onFiltersChange?: (filters: PromptCategoriesFilterState) => void;
}

export default function PromptCategoriesFlow({
  filters,
  onFiltersChange,
}: PromptCategoriesFlowProps) {
  const { cache, loading, error, isCached, fetchData, refetch } = useVisuals();

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const layoutDirection = VISUALS_CONFIG.DEFAULT_LAYOUT_DIRECTION;

  // ── Track which Subcategories have their prompts expanded ────────────────
  const [expandedSubcategories, setExpandedSubcategories] = useState<Set<string>>(
    new Set()
  );
  const showTagsAnalysis = true;

  // ── Confirm Modal State ──────────────────────────────────────────────────
  // ── Fetch data on mount (respects TTL cache) ─────────────────────────────
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredCache = useMemo(() => {
    if (!cache || !filters) return cache;

    const categories = cache.categories
      .filter((category) => filters.categoryIds.has(category.id))
      .map((category) => ({
        ...category,
        subcategories: (category.subcategories ?? []).filter((subcategory) =>
          filters.subcategoryIds.has(subcategory.id)
        ),
      }));

    const prompts = cache.prompts.filter(
      (prompt) =>
        filters.promptIds.has(prompt.id) &&
        filters.categoryIds.has(prompt.categoryId) &&
        filters.subcategoryIds.has(prompt.subCategoryId)
    );

    return {
      ...cache,
      categories,
      prompts,
    };
  }, [cache, filters]);

  const promptIdsBySubcategory = useMemo(() => {
    const next = new Map<string, string[]>();
    (cache?.prompts ?? []).forEach((prompt) => {
      const current = next.get(prompt.subCategoryId) ?? [];
      current.push(prompt.id);
      next.set(prompt.subCategoryId, current);
    });
    return next;
  }, [cache]);

  const promptIdsByCategory = useMemo(() => {
    const next = new Map<string, string[]>();
    (cache?.prompts ?? []).forEach((prompt) => {
      const current = next.get(prompt.categoryId) ?? [];
      current.push(prompt.id);
      next.set(prompt.categoryId, current);
    });
    return next;
  }, [cache]);

  const categoryIdBySubcategory = useMemo(() => {
    const next = new Map<string, string>();
    (cache?.categories ?? []).forEach((category) => {
      (category.subcategories ?? []).forEach((subcategory) => {
        next.set(subcategory.id, category.id);
      });
    });
    return next;
  }, [cache]);

  const fullPromptCountByCategory = useMemo(() => {
    const next = new Map<string, number>();
    (cache?.prompts ?? []).forEach((prompt) => {
      next.set(prompt.categoryId, (next.get(prompt.categoryId) ?? 0) + 1);
    });
    return next;
  }, [cache]);

  const fullPromptCountBySubcategory = useMemo(() => {
    const next = new Map<string, number>();
    (cache?.prompts ?? []).forEach((prompt) => {
      next.set(prompt.subCategoryId, (next.get(prompt.subCategoryId) ?? 0) + 1);
    });
    return next;
  }, [cache]);

  const fullSubcategoryCountByCategory = useMemo(() => {
    const next = new Map<string, number>();
    (cache?.categories ?? []).forEach((category) => {
      next.set(category.id, category.subcategories?.length ?? 0);
    });
    return next;
  }, [cache]);

  const fullPromptTagCountMap = useMemo(() => {
    const next = new Map<string, number>();
    (cache?.prompts ?? []).forEach((prompt) => {
      (prompt.tags ?? []).forEach((tag) => {
        next.set(tag, (next.get(tag) ?? 0) + 1);
      });
    });
    return next;
  }, [cache]);

  const fullCategoryTagCountMap = useMemo(() => {
    const next = new Map<string, number>();
    (cache?.categories ?? []).forEach((category) => {
      (category.tags ?? []).forEach((tag) => {
        next.set(tag, (next.get(tag) ?? 0) + 1);
      });
    });
    return next;
  }, [cache]);

  useEffect(() => {
    if (!filteredCache) return;
    const allSubcategoryIds = filteredCache.categories.flatMap((category) =>
      (category.subcategories ?? []).map((subcategory) => subcategory.id)
    );
    setExpandedSubcategories(new Set(allSubcategoryIds));
  }, [filteredCache]);

  // ── Toggle expand for a single subcategory ───────────────────────────────
  const handleToggleSubcategoryExpand = useCallback((subcategoryId: string) => {
    if (!filters || !onFiltersChange) return;

    const promptIds = promptIdsBySubcategory.get(subcategoryId) ?? [];
    const hasAnySelected = promptIds.some((promptId) => filters.promptIds.has(promptId));
    const nextPromptIds = new Set(filters.promptIds);
    const nextCategoryIds = new Set(filters.categoryIds);
    const nextSubcategoryIds = new Set(filters.subcategoryIds);
    const categoryId = categoryIdBySubcategory.get(subcategoryId);

    if (hasAnySelected) {
      promptIds.forEach((promptId) => nextPromptIds.delete(promptId));
    } else {
      promptIds.forEach((promptId) => nextPromptIds.add(promptId));
      nextSubcategoryIds.add(subcategoryId);
      if (categoryId) nextCategoryIds.add(categoryId);
    }

    onFiltersChange({
      categoryIds: nextCategoryIds,
      subcategoryIds: nextSubcategoryIds,
      promptIds: nextPromptIds,
    });
  }, [categoryIdBySubcategory, filters, onFiltersChange, promptIdsBySubcategory]);

  // ── Toggle expand for a whole category (Bulk Toggle) ─────────────────────
  const handleToggleCategoryExpand = useCallback(
    (categoryId: string) => {
      if (!filters || !onFiltersChange || !cache) return;

      const promptIds = promptIdsByCategory.get(categoryId) ?? [];
      const hasAnySelected = promptIds.some((promptId) => filters.promptIds.has(promptId));
      const nextPromptIds = new Set(filters.promptIds);
      const nextCategoryIds = new Set(filters.categoryIds);
      const nextSubcategoryIds = new Set(filters.subcategoryIds);
      const category = cache.categories.find((item) => item.id === categoryId);

      if (hasAnySelected) {
        promptIds.forEach((promptId) => nextPromptIds.delete(promptId));
      } else {
        promptIds.forEach((promptId) => nextPromptIds.add(promptId));
        nextCategoryIds.add(categoryId);
        (category?.subcategories ?? []).forEach((subcategory) =>
          nextSubcategoryIds.add(subcategory.id)
        );
      }

      onFiltersChange({
        categoryIds: nextCategoryIds,
        subcategoryIds: nextSubcategoryIds,
        promptIds: nextPromptIds,
      });
    },
    [cache, filters, onFiltersChange, promptIdsByCategory]
  );

  // ── Toggle expand all (Global) ───────────────────────────────────────────
  // ── Build graph (nodes + edges) from cache ───────────────────────────────
  const buildGraph = useCallback(
    async (
      categories: Category[],
      prompts: Prompt[],
      expandedSubs: Set<string>,
      direction: 'TB' | 'LR',
      currentNodes: Node[] = [],
      tagsAnalysis: boolean = false
    ) => {
      const safeCats = (categories || []).filter(Boolean);
      const safePrompts = (prompts || []).filter(Boolean);
      
      const rawNodes: Node[] = [];
      const rawEdges: Edge[] = [];

      // ─── Tags Global Analysis ──────────────────────────────────────────
      const promptTagMap = tagsAnalysis ? fullPromptTagCountMap : new Map<string, number>();
      const categoryTagMap = tagsAnalysis ? fullCategoryTagCountMap : new Map<string, number>();

      // ─── Root Node (Fotoyan) ──────────────────────────────────────────
      const rootNodeId = 'root-fotoyan';
      rawNodes.push({
        id: rootNodeId,
        type: 'root',
        position: { x: 0, y: 0 },
        data: {
          id: 'fotoyan-root',
          name: 'Fotoyan',
          iconImage: '/images/logo.png',
          isActive: true,
          subcategoryCount: safeCats.length,
          promptCount: safePrompts.length,
          isExpanded: true,
          onToggleExpand: () => {},
        } satisfies CategoryNodeData,
      });

      // ─── Sort Categories by 'order' ──────────────────────────────────────
      const sortedCategories = [...safeCats].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

      sortedCategories.filter(Boolean).forEach((cat) => {
        const catNodeId = `cat-${cat.id}`;
        
        // ── Root → Category edge
        rawEdges.push({
          id: `e-${rootNodeId}-${catNodeId}`,
          source: rootNodeId,
          target: catNodeId,
          ...edgeDefaults,
        });

        // ── Check if any subcategory in this category is expanded (for Category UI status)
        const catSubs = cat.subcategories || [];
        const categoryPromptIds = promptIdsByCategory.get(cat.id) ?? [];
        const isAnySubExpanded = categoryPromptIds.some((promptId) =>
          filters?.promptIds.has(promptId)
        );

        // ── Category node
        rawNodes.push({
          id: catNodeId,
          type: 'category',
          position: { x: 0, y: 0 },
          data: {
            id: cat.id,
            name: cat.name,
            iconImage: cat.iconImage || '',
            isActive: cat.isActive !== false,
            subcategoryCount:
              fullSubcategoryCountByCategory.get(cat.id) ?? catSubs.length,
            promptCount:
              fullPromptCountByCategory.get(cat.id) ??
              countPromptsForCategory(prompts, cat.id),
            isExpanded: isAnySubExpanded,
            onToggleExpand: handleToggleCategoryExpand,
          } satisfies CategoryNodeData,
        });

        // ─── Tags Analysis Overlay for Categories (Vertical Spine) ───
        const categoryTags = cat.tags || [];
        if (tagsAnalysis && categoryTags.length > 0) {
          let lastParentCatId = catNodeId;
          let lastSourceHandleCat = 'tags-source';

          categoryTags.forEach((tagText, index) => {
            const tagId = `cat-tag-${cat.id}-${tagText.toLowerCase().replace(/\s+/g, '-')}`;
            const count = categoryTagMap.get(tagText) || 0;
            
            // Add Tag Node
            rawNodes.push({
              id: tagId,
              type: 'tag',
              position: { x: 0, y: 0 },
              data: {
                id: tagId,
                label: tagText,
                isUnique: count === 1,
                promptCount: count,
                parentId: cat.id,
                parentType: 'category',
              } satisfies TagNodeData,
            });

            // Connect from previous node to this tag
            rawEdges.push({
              id: `e-${lastParentCatId}-${tagId}`,
              source: lastParentCatId,
              target: tagId,
              sourceHandle: lastSourceHandleCat,
              targetHandle: 'tags-target',
              type: 'step',
              animated: true,
              style: { 
                stroke: count === 1 ? '#ef4444' : '#806eb5', 
                strokeWidth: 1,
                opacity: index === 0 ? 1 : 0.6
              },
              markerEnd: index === categoryTags.length - 1 
                ? { type: MarkerType.ArrowClosed, color: count === 1 ? '#ef4444' : '#806eb5', width: 10, height: 10 }
                : undefined,
            });

            // Update spine anchors 
            lastParentCatId = tagId;
            lastSourceHandleCat = 'tags-source';
          });
        }

        // ─── Sort Subcategories by 'order' ──────────────────────────────────
        const sortedSubcategories = [...catSubs].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

        sortedSubcategories.filter(Boolean).forEach((sub) => {
          const subNodeId = `sub-${sub.id}`;
          const subcategoryPromptIds = promptIdsBySubcategory.get(sub.id) ?? [];
          const isExp = subcategoryPromptIds.some((promptId) =>
            filters?.promptIds.has(promptId)
          );

          // ── Subcategory node
          rawNodes.push({
            id: subNodeId,
            type: 'subcategory',
            position: { x: 0, y: 0 },
            data: {
              id: sub.id,
              name: sub.name,
              isActive: sub.isActive !== false,
              promptCount:
                fullPromptCountBySubcategory.get(sub.id) ??
                countPromptsForSubcategory(prompts, sub.id),
              isExpanded: isExp,
              onToggleExpand: handleToggleSubcategoryExpand,
            } satisfies SubcategoryNodeData,
          });

          // Cat → Sub edge
          rawEdges.push({
            id: `e-${catNodeId}-${subNodeId}`,
            source: catNodeId,
            target: subNodeId,
            ...edgeDefaults,
          });

          // ── Prompt nodes (if expanded)
          if (isExp) {
            const subPrompts = prompts.filter((p) => p.subCategoryId === sub.id);
            // Prompts are ordered by createdAt desc by default from service
            subPrompts.forEach((pmt) => {
              const pmtNodeId = `pmt-${pmt.id}`;
              rawNodes.push({
                id: pmtNodeId,
                type: 'prompt',
                position: { x: 0, y: 0 },
                data: {
                  id: pmt.id,
                  title: pmt.title,
                  url: pmt.url || '',
                  isTrending: pmt.isTrending || false,
                  tags: pmt.tags || [],
                  likesCount: pmt.likesCount || 0,
                  searchCount: pmt.searchCount || 0,
                } satisfies PromptNodeData,
              });

              rawEdges.push({
                id: `e-${subNodeId}-${pmtNodeId}`,
                source: subNodeId,
                target: pmtNodeId,
                ...edgeDefaults,
                style: { ...edgeDefaults.style, stroke: '#362e4d', strokeWidth: 1 },
                markerEnd: { ...edgeDefaults.markerEnd, color: '#362e4d' },
              });

              // ─── Tags Analysis Overlay (Vertical Spine Implementation) ───
              if (tagsAnalysis && pmt.tags && pmt.tags.length > 0) {
                let lastParentId = pmtNodeId;
                let lastSourceHandle = 'tags-source';

                pmt.tags.forEach((tagText, index) => {
                  const tagId = `tag-${pmt.id}-${tagText.toLowerCase().replace(/\s+/g, '-')}`;
                  const count = promptTagMap.get(tagText) || 0;
                  
                  // Add Tag Node
                  rawNodes.push({
                    id: tagId,
                    type: 'tag',
                    position: { x: 0, y: 0 },
                    data: {
                      id: tagId,
                      label: tagText,
                      isUnique: count === 1,
                      promptCount: count,
                      parentId: pmt.id,
                      parentType: 'prompt',
                    } satisfies TagNodeData,
                  });

                  // Connect from previous node to this tag
                  rawEdges.push({
                    id: `e-${lastParentId}-${tagId}`,
                    source: lastParentId,
                    target: tagId,
                    sourceHandle: lastSourceHandle,
                    targetHandle: 'tags-target',
                    type: 'step',
                    animated: true,
                    style: { 
                      stroke: promptTagMap.get(tagText) === 1 ? '#ef4444' : '#806eb5', 
                      strokeWidth: 1,
                      opacity: index === 0 ? 1 : 0.6 // Slightly fade inter-tag lines
                    },
                    // Remove markers between tags to create a continuous 'spine'
                    markerEnd: index === pmt.tags.length - 1 
                      ? { type: MarkerType.ArrowClosed, color: promptTagMap.get(tagText) === 1 ? '#ef4444' : '#806eb5', width: 10, height: 10 }
                      : undefined
                  });

                  // Set this tag as the parent for the next tag
                  lastParentId = tagId;
                  lastSourceHandle = 'tags-source';
                });
              }
            });
          }
        });
      });

      // Run ELKjs layout to compute (x, y) for every node
      try {
        const laidOutNodes = await computeLayout(
          rawNodes, 
          rawEdges, 
          direction, 
          currentNodes
        );
        return { nodes: laidOutNodes, edges: rawEdges };
      } catch (err) {
        console.error('BuildGraph Layout Error:', err);
        return { nodes: rawNodes, edges: rawEdges };
      }
    },
    [
      filters?.promptIds,
      fullPromptCountByCategory,
      fullPromptCountBySubcategory,
      fullSubcategoryCountByCategory,
      handleToggleSubcategoryExpand,
      handleToggleCategoryExpand,
      fullPromptTagCountMap,
      fullCategoryTagCountMap,
      promptIdsByCategory,
      promptIdsBySubcategory,
    ]
  );

  // ── Re-build graph whenever data or expand state changes ─────────────────
  useEffect(() => {
    if (!filteredCache) return;

    buildGraph(
      filteredCache.categories,
      filteredCache.prompts,
      expandedSubcategories,
      layoutDirection,
      nodes, // pass current nodes for stability
      showTagsAnalysis
    ).then(({ nodes: n, edges: e }) => {
        setNodes(n);
        setEdges(e);
      }
    );
  }, [filteredCache, expandedSubcategories, layoutDirection, buildGraph, setNodes, setEdges, showTagsAnalysis]);

  // ── Handle Toggle Tags Analysis ─────────────────────────────────────────
  // ── Handle layout direction change ───────────────────────────────────────
  // ── MiniMap node colour by type ──────────────────────────────────────────
  const minimapNodeColor = useCallback((node: Node) => {
    const colors = VISUALS_CONFIG.MINIMAP.nodeColor;
    if (node.type === 'category') return colors.category;
    if (node.type === 'subcategory') return colors.subcategory;
    return colors.prompt;
  }, []);


  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <VisualsToolbar
        cache={cache}
        isCached={isCached}
        loading={loading}
        onRefresh={refetch}
      />

      {/* React Flow Canvas */}
      <div className="flex-1 rounded-xl border border-primary/10 overflow-hidden bg-white shadow-sm">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={true}
          selectNodesOnDrag={false}
          selectionOnDrag={false}
          edgesFocusable={false}
          edgesUpdatable={false}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.05}
          maxZoom={2}
          attributionPosition="bottom-left"
          className="static-visualizer"
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#806eb520"
          />
          <Controls
            showInteractive={false}
            position="bottom-right"
            style={{ borderRadius: 8, overflow: 'hidden' }}
          />
          <MiniMap
            nodeColor={minimapNodeColor}
            maskColor={VISUALS_CONFIG.MINIMAP.maskColor}
            className="!bg-white !border-primary/10 !shadow-md !rounded-lg"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
