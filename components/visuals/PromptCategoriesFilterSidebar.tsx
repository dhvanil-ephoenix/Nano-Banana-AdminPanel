'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  expandAllFeature,
  hotkeysCoreFeature,
  searchFeature,
  selectionFeature,
  syncDataLoaderFeature,
  TreeState,
} from '@headless-tree/core';
import { useTree } from '@headless-tree/react';

import { Icons } from '@/config/icons';
import { Input } from '@/components/ui/input';
import { Tree, TreeItem, TreeItemLabel } from '@/components/ui/tree';
import { VisualsCache, PromptCategoriesFilterState } from '@/lib/types/visuals.types';

interface TreeDataItem {
  name: string;
  kind: 'root' | 'category' | 'subcategory' | 'select-all-prompts' | 'prompt';
  entityId?: string;
  parentSubcategoryId?: string;
  children?: string[];
  count?: number;
  isTrending?: boolean;
  isActive?: boolean;
}

interface CheckboxState {
  checked: boolean;
  indeterminate: boolean;
}

interface PromptCategoriesFilterSidebarProps {
  cache: VisualsCache | null;
  filters: PromptCategoriesFilterState;
  onFiltersChange: (filters: PromptCategoriesFilterState) => void;
}

const indent = 18;
const rootItemId = 'all';

function Checkbox({
  state,
  onChange,
  label,
}: {
  state: CheckboxState;
  onChange: () => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = state.indeterminate;
    }
  }, [state.indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={state.checked}
      aria-label={label}
      onClick={(event) => event.stopPropagation()}
      onChange={(event) => {
        event.stopPropagation();
        onChange();
      }}
      className="h-4 w-4 rounded border-primary/20 text-accent accent-accent focus:ring-accent"
    />
  );
}

function buildAllFilters(cache: VisualsCache | null): PromptCategoriesFilterState {
  return {
    categoryIds: new Set(cache?.categories.map((category) => category.id) ?? []),
    subcategoryIds: new Set(
      cache?.categories.flatMap((category) =>
        (category.subcategories ?? []).map((subcategory) => subcategory.id)
      ) ?? []
    ),
    promptIds: new Set(),
  };
}

export default function PromptCategoriesFilterSidebar({
  cache,
  filters,
  onFiltersChange,
}: PromptCategoriesFilterSidebarProps) {
  const [state, setState] = useState<Partial<TreeState<TreeDataItem>>>({});
  const [searchValue, setSearchValue] = useState('');
  const [filteredItems, setFilteredItems] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const { items, categoryPromptIds, subcategoryPromptIds, initialExpandedItems } =
    useMemo(() => {
      const nextItems: Record<string, TreeDataItem> = {
        [rootItemId]: {
          name: 'All Filters',
          kind: 'root',
          children: [],
          count: cache?.prompts.length ?? 0,
        },
      };
      const nextCategoryPromptIds = new Map<string, string[]>();
      const nextSubcategoryPromptIds = new Map<string, string[]>();
      const expanded = [rootItemId];

      (cache?.categories ?? []).forEach((category) => {
        const categoryItemId = `category-${category.id}`;
        nextItems[rootItemId].children?.push(categoryItemId);
        nextItems[categoryItemId] = {
          name: category.name,
          kind: 'category',
          entityId: category.id,
          children: [],
          count: cache?.prompts.filter((prompt) => prompt.categoryId === category.id).length ?? 0,
          isActive: category.isActive !== false,
        };

        const catPromptIds: string[] = [];
        (category.subcategories ?? []).forEach((subcategory) => {
          const subcategoryItemId = `subcategory-${subcategory.id}`;
          const selectAllItemId = `select-all-${subcategory.id}`;
          const prompts = (cache?.prompts ?? []).filter(
            (prompt) => prompt.subCategoryId === subcategory.id
          );
          nextItems[categoryItemId].children?.push(subcategoryItemId);
          nextItems[subcategoryItemId] = {
            name: subcategory.name,
            kind: 'subcategory',
            entityId: subcategory.id,
            children: [selectAllItemId],
            count: prompts.length,
            isActive: subcategory.isActive !== false,
          };

          nextItems[selectAllItemId] = {
            name: 'Select all prompts',
            kind: 'select-all-prompts',
            entityId: subcategory.id,
            parentSubcategoryId: subcategory.id,
            count: prompts.length,
          };

          const subPromptIds = prompts.map((prompt) => prompt.id);
          nextSubcategoryPromptIds.set(subcategory.id, subPromptIds);
          catPromptIds.push(...subPromptIds);

          prompts.forEach((prompt) => {
            const promptItemId = `prompt-${prompt.id}`;
            nextItems[subcategoryItemId].children?.push(promptItemId);
            nextItems[promptItemId] = {
              name: prompt.title,
              kind: 'prompt',
              entityId: prompt.id,
              parentSubcategoryId: subcategory.id,
              isTrending: prompt.isTrending || false,
            };
          });
        });

        nextCategoryPromptIds.set(category.id, catPromptIds);
        if ((category.subcategories ?? []).length > 0) {
          expanded.push(categoryItemId);
        }
      });

      return {
        items: nextItems,
        categoryPromptIds: nextCategoryPromptIds,
        subcategoryPromptIds: nextSubcategoryPromptIds,
        initialExpandedItems: expanded,
      };
    }, [cache]);

  useEffect(() => {
    setState((previous) => ({
      ...previous,
      expandedItems: initialExpandedItems,
    }));
  }, [initialExpandedItems]);

  const tree = useTree<TreeDataItem>({
    state,
    setState,
    initialState: {
      expandedItems: initialExpandedItems,
    },
    indent,
    rootItemId,
    getItemName: (item) => item.getItemData()?.name ?? item.getId(),
    isItemFolder: (item) => (item.getItemData()?.children?.length ?? 0) > 0,
    dataLoader: {
      getItem: (itemId) => items[itemId],
      getChildren: (itemId) => items[itemId]?.children ?? [],
    },
    features: [
      syncDataLoaderFeature,
      hotkeysCoreFeature,
      selectionFeature,
      searchFeature,
      expandAllFeature,
    ],
  });

  const allPromptIds = cache?.prompts.map((prompt) => prompt.id) ?? [];
  const selectedPromptCount = filters.promptIds.size;

  const getItemCheckboxState = (itemData: TreeDataItem): CheckboxState => {
    if (itemData.kind === 'root') {
      return {
        checked:
          selectedPromptCount === allPromptIds.length &&
          filters.categoryIds.size === (cache?.categories.length ?? 0) &&
          filters.subcategoryIds.size ===
            (cache?.categories.flatMap((category) => category.subcategories ?? []).length ?? 0),
        indeterminate:
          selectedPromptCount > 0 ||
          filters.categoryIds.size > 0 ||
          filters.subcategoryIds.size > 0,
      };
    }

    if (itemData.kind === 'category' && itemData.entityId) {
      return {
        checked: filters.categoryIds.has(itemData.entityId),
        indeterminate: false,
      };
    }

    if (itemData.kind === 'subcategory' && itemData.entityId) {
      return {
        checked: filters.subcategoryIds.has(itemData.entityId),
        indeterminate: false,
      };
    }

    if (itemData.kind === 'select-all-prompts' && itemData.parentSubcategoryId) {
      const promptIds = subcategoryPromptIds.get(itemData.parentSubcategoryId) ?? [];
      const selected = promptIds.filter((id) => filters.promptIds.has(id)).length;
      return {
        checked: promptIds.length > 0 && selected === promptIds.length,
        indeterminate: selected > 0 && selected < promptIds.length,
      };
    }

    return {
      checked: Boolean(itemData.entityId && filters.promptIds.has(itemData.entityId)),
      indeterminate: false,
    };
  };

  const updateSelection = (itemData: TreeDataItem) => {
    const next = {
      categoryIds: new Set(filters.categoryIds),
      subcategoryIds: new Set(filters.subcategoryIds),
      promptIds: new Set(filters.promptIds),
    };
    const checkboxState = getItemCheckboxState(itemData);
    const shouldSelect = !checkboxState.checked || checkboxState.indeterminate;

    if (itemData.kind === 'root') {
      onFiltersChange(
        shouldSelect
          ? {
              categoryIds: new Set(cache?.categories.map((category) => category.id) ?? []),
              subcategoryIds: new Set(
                cache?.categories.flatMap((category) =>
                  (category.subcategories ?? []).map((subcategory) => subcategory.id)
                ) ?? []
              ),
              promptIds: new Set(allPromptIds),
            }
          : {
              categoryIds: new Set(),
              subcategoryIds: new Set(),
              promptIds: new Set(),
            }
      );
      return;
    }

    if (itemData.kind === 'category' && itemData.entityId) {
      const category = cache?.categories.find((cat) => cat.id === itemData.entityId);
      const promptIds = categoryPromptIds.get(itemData.entityId) ?? [];

      if (shouldSelect) {
        next.categoryIds.add(itemData.entityId);
        (category?.subcategories ?? []).forEach((subcategory) =>
          next.subcategoryIds.add(subcategory.id)
        );
      } else {
        next.categoryIds.delete(itemData.entityId);
        (category?.subcategories ?? []).forEach((subcategory) =>
          next.subcategoryIds.delete(subcategory.id)
        );
        promptIds.forEach((promptId) => next.promptIds.delete(promptId));
      }
    }

    if (itemData.kind === 'subcategory' && itemData.entityId) {
      const category = cache?.categories.find((cat) =>
        (cat.subcategories ?? []).some((subcategory) => subcategory.id === itemData.entityId)
      );
      const promptIds = subcategoryPromptIds.get(itemData.entityId) ?? [];

      if (shouldSelect) {
        next.subcategoryIds.add(itemData.entityId);
        if (category) next.categoryIds.add(category.id);
      } else {
        next.subcategoryIds.delete(itemData.entityId);
        promptIds.forEach((promptId) => next.promptIds.delete(promptId));
        if (
          category &&
          (category.subcategories ?? []).every((subcategory) => !next.subcategoryIds.has(subcategory.id))
        ) {
          next.categoryIds.delete(category.id);
        }
      }
    }

    if (itemData.kind === 'select-all-prompts' && itemData.parentSubcategoryId) {
      const promptIds = subcategoryPromptIds.get(itemData.parentSubcategoryId) ?? [];
      if (shouldSelect) {
        promptIds.forEach((promptId) => next.promptIds.add(promptId));
      } else {
        promptIds.forEach((promptId) => next.promptIds.delete(promptId));
      }
    }

    if (itemData.kind === 'prompt' && itemData.entityId) {
      const prompt = cache?.prompts.find((item) => item.id === itemData.entityId);

      if (shouldSelect) {
        next.promptIds.add(itemData.entityId);
        if (prompt) {
          next.categoryIds.add(prompt.categoryId);
          next.subcategoryIds.add(prompt.subCategoryId);
        }
      } else {
        next.promptIds.delete(itemData.entityId);
        if (prompt) {
          const siblingIds = subcategoryPromptIds.get(prompt.subCategoryId) ?? [];
          if (siblingIds.every((promptId) => !next.promptIds.has(promptId))) {
            next.subcategoryIds.delete(prompt.subCategoryId);
          }
          const categoryIds = categoryPromptIds.get(prompt.categoryId) ?? [];
          if (categoryIds.every((promptId) => !next.promptIds.has(promptId))) {
            next.categoryIds.delete(prompt.categoryId);
          }
        }
      }
    }

    onFiltersChange(next);
  };

  const handleClearSearch = () => {
    setSearchValue('');
    setFilteredItems([]);
    setState((previous) => ({
      ...previous,
      expandedItems: initialExpandedItems,
    }));
    inputRef.current?.focus();
  };

  const isExpanded = (state.expandedItems?.length ?? 0) > initialExpandedItems.length;

  const handleToggleExpand = () => {
    if (isExpanded) {
      setState((previous) => ({
        ...previous,
        expandedItems: initialExpandedItems,
      }));
    } else {
      tree.expandAll();
    }
  };

  useEffect(() => {
    if (!searchValue) {
      setFilteredItems([]);
      return;
    }

    const allItems = tree
      .getItems()
      .filter((item) => item && typeof item.getItemData === 'function');
    const directMatches = allItems
      .filter((item) =>
        item.getItemName().toLowerCase().includes(searchValue.toLowerCase())
      )
      .map((item) => item.getId());
    const visibleIds = new Set(directMatches);

    directMatches.forEach((matchId) => {
      let item = allItems.find((candidate) => candidate.getId() === matchId);
      while (item?.getParent && item.getParent()) {
        const parent = item.getParent();
        if (!parent) break;
        visibleIds.add(parent.getId());
        item = parent;
      }
    });

    setFilteredItems(Array.from(visibleIds));
    setState((previous) => ({
      ...previous,
      expandedItems: allItems
        .filter((item) => item.isFolder())
        .map((item) => item.getId()),
    }));
  }, [searchValue, tree]);

  const shouldShowItem = (itemId: string) => {
    if (!searchValue) return true;
    return filteredItems.includes(itemId);
  };

  const renderedItems = tree.getItems().flatMap((item) => {
    if (!item || typeof item.getItemData !== 'function') {
      return [];
    }

    try {
      const itemData = item.getItemData();
      return itemData ? [item] : [];
    } catch {
      return [];
    }
  });

  return (
    <aside className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-primary/10 bg-white shadow-sm lg:w-[360px] lg:min-w-[360px]">
      <div className="border-b border-primary/10 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-heading text-lg font-bold text-primary">
              Filter Hierarchy
            </p>
            <p className="mt-1 font-body text-xs text-secondary">
              {selectedPromptCount} of {allPromptIds.length} prompts visible
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleExpand}
              className="flex size-8 items-center justify-center rounded-lg bg-secondary/10 text-secondary transition-colors hover:bg-accent hover:text-primary active:scale-[0.97] cursor-pointer"
              title={isExpanded ? "Collapse All" : "Expand All"}
            >
              {isExpanded ? <Icons.chevronUp size={16} /> : <Icons.chevronDown size={16} />}
            </button>
          </div>
        </div>

        <div className="relative mt-4">
          <Input
            ref={inputRef}
            className="peer ps-9"
            value={searchValue}
            onChange={(event) => {
              setSearchValue(event.target.value);
              const searchProps = tree.getSearchInputElementProps();
              searchProps.onChange?.(event);
            }}
            type="search"
            placeholder="Filter categories, subcategories, prompts..."
          />
          <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-secondary/80">
            <Icons.filter className="size-4" aria-hidden="true" />
          </div>
          {searchValue && (
            <button
              className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md text-secondary/80 transition-colors hover:text-primary"
              aria-label="Clear search"
              onClick={handleClearSearch}
            >
              <Icons.circleX className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <Tree indent={indent} tree={tree} className="gap-0.5">
          {searchValue && filteredItems.length === 0 ? (
            <p className="px-3 py-6 text-center font-body text-sm text-secondary">
              No filters found for "{searchValue}"
            </p>
          ) : (
            renderedItems.map((item) => {
              const itemData = item.getItemData();
              const isVisible = shouldShowItem(item.getId());
              const checkboxState = getItemCheckboxState(itemData);

              return (
                <TreeItem
                  key={item.getId()}
                  item={item}
                  asChild
                  data-visible={isVisible || !searchValue}
                  className="group data-[visible=false]:hidden"
                >
                  <div>
                    <TreeItemLabel className="min-h-9 w-full rounded-lg px-2 hover:bg-background">
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <Checkbox
                          state={checkboxState}
                          label={item.getItemName()}
                          onChange={() => updateSelection(itemData)}
                        />
                        {itemData.kind === 'prompt' ? (
                          <Icons.wandSparkles className="size-4 flex-shrink-0 text-accent" />
                        ) : itemData.kind === 'select-all-prompts' ? (
                          <Icons.list className="size-4 flex-shrink-0 text-accent" />
                        ) : item.isExpanded() ? (
                          <Icons.folderOpen className="size-4 flex-shrink-0 text-secondary" />
                        ) : (
                          <Icons.folder className="size-4 flex-shrink-0 text-secondary" />
                        )}
                        <span className="truncate font-body text-sm text-primary">
                          {item.getItemName()}
                        </span>
                        {(itemData.kind === 'category' || itemData.kind === 'subcategory') && (
                          <span
                            className={`h-2 w-2 flex-shrink-0 rounded-full ${
                              itemData.isActive ? 'bg-emerald-500' : 'bg-slate-300'
                            }`}
                            title={itemData.isActive ? 'Active' : 'Inactive'}
                          />
                        )}
                        {itemData.kind === 'prompt' && itemData.isTrending && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-body text-[10px] font-semibold uppercase tracking-[0.04em] text-amber-700">
                            Trending
                          </span>
                        )}
                        {typeof itemData.count === 'number' && (
                          <span className="ml-auto rounded-full bg-background px-2 py-0.5 font-body text-[11px] font-semibold text-secondary">
                            {itemData.count}
                          </span>
                        )}
                      </span>
                    </TreeItemLabel>
                  </div>
                </TreeItem>
              );
            })
          )}
        </Tree>
      </div>
    </aside>
  );
}

export { buildAllFilters };
