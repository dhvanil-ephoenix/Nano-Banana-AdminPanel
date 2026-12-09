'use client';

import { useState } from 'react';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import CategoryDeleteModal from '@/components/categories/utils/CategoryDeleteModal';
import { useCategoriesList } from '@/lib/hooks/useCategoriesList';
import { exportCategories, ExportFormat } from '@/lib/utils/exportCategories';

// Import list components
import PageHeader from '@/components/categories/list/PageHeader';
import SearchFilterBar from '@/components/categories/list/SearchFilterBar';
import StatsCards from '@/components/categories/list/StatsCards';
import CategoriesTable from '@/components/categories/list/CategoriesTable';
import EmptyState from '@/components/categories/list/EmptyState';
import ErrorMessage from '@/components/categories/list/ErrorMessage';
import { useRouter } from 'next/navigation';

export default function CategoriesPage() {
  const {
    // Data
    categories,
    filteredAndSortedCategories,
    userCache,
    expandedCategories,
    
    // Loading states
    loading,
    
    // Filter states
    searchQuery,
    sortField,
    sortOrder,
    subcategoryFilter,
    // Columns state
    columns,
    handleToggleColumn,
    handleResetColumns,
    hasActiveFilters,
    
    // Actions
    setSearchQuery,
    setSubcategoryFilter,
    handleSort,
    clearFilters,
    toggleCategory,
    
    // CRUD operations
    handleAddCategory,
    handleViewCategory,
    handleEditCategory,
    handleDeleteCategoryClick,
    handleToggleCategoryActive,
    handleToggleCategoryShuffleLock,
    handleToggleSubcategoryActive,
    handleAddSubcategory,
    handleEditSubcategory,
    handleDeleteSubcategoryClick,
    handleDeleteConfirm,
    
    // Delete modal
    deleteModal,
    setDeleteModal,
    
    // Utilities
    formatTimestamp,
    
    // Reshuffle operations
    handleReshuffleCategories,
    handleRevertCategoriesOrder,
  } = useCategoriesList();

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: async () => {},
  });

  const handleReshuffleClick = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Reshuffle Categories',
      message: 'Are you sure you want to randomly reshuffle the order of all categories? Categories with "Shuffle Lock" enabled will keep their current positions.',
      onConfirm: async () => {
        await handleReshuffleCategories();
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleRevertClick = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Revert Category Order',
      message: 'Are you sure you want to revert all categories back to their original default order?',
      onConfirm: async () => {
        await handleRevertCategoriesOrder();
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  // Handle export
  const handleExport = (format: ExportFormat) => {
    exportCategories(format, {
      categories: filteredAndSortedCategories,
      userCache,
      formatTimestamp,
    });
  };

  const router = useRouter();

  // Handle view trash
  const handleViewTrash = () => {
    router.push('/categories/trash');
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'Categories' }]} />

        {/* Page Header */}
        <PageHeader 
          onAddCategory={handleAddCategory} 
          onExport={handleExport} 
          onViewTrash={handleViewTrash} 
          onReshuffle={handleReshuffleClick}
          onRevertReshuffle={handleRevertClick}
          isReshuffling={loading}
          totalCategories={filteredAndSortedCategories.length} 
        />

        {/* Search and Filter Bar */}
        <SearchFilterBar
          searchQuery={searchQuery}
          subcategoryFilter={subcategoryFilter}
          hasActiveFilters={hasActiveFilters}
          totalCategories={categories.length}
          filteredCount={filteredAndSortedCategories.length}
          onSearchChange={setSearchQuery}
          onSubcategoryFilterChange={setSubcategoryFilter}
          onClearFilters={clearFilters}
          columns={columns}
          onToggleColumn={handleToggleColumn}
          onResetColumns={handleResetColumns}
        />

        {/* Stats Cards */}
        <StatsCards categories={categories} />

        {/* Categories Table - Only show if there are results */}
        {filteredAndSortedCategories.length > 0 && (
          <CategoriesTable
            categories={filteredAndSortedCategories}
            userCache={userCache}
            expandedCategories={expandedCategories}
            sortField={sortField}
            sortOrder={sortOrder}
            formatTimestamp={formatTimestamp}
            onSort={handleSort}
            onToggle={toggleCategory}
            onView={handleViewCategory}
            onEdit={handleEditCategory}
            onDelete={handleDeleteCategoryClick}
            onToggleActive={handleToggleCategoryActive}
            onToggleShuffleLock={handleToggleCategoryShuffleLock}
            onToggleActiveSubcategory={handleToggleSubcategoryActive}
            onAddSubcategory={handleAddSubcategory}
            onEditSubcategory={handleEditSubcategory}
            onDeleteSubcategory={handleDeleteSubcategoryClick}
            columns={columns}
          />
        )}

        {/* No Results Message - Show when filters are active but no matches */}
        {filteredAndSortedCategories.length === 0 && categories.length > 0 && (
          <EmptyState type="no-results" onClearFilters={clearFilters} />
        )}

        {/* No Data Message - Show when database is truly empty */}
        {categories.length === 0 && (
          <EmptyState type="no-data" onAddCategory={handleAddCategory} />
        )}

        {/* Category Delete Confirmation Modal with Usage Info */}
        {deleteModal.type === 'category' && (
          <CategoryDeleteModal
            isOpen={deleteModal.isOpen}
            onClose={() =>
              setDeleteModal({
                isOpen: false,
                type: 'category',
                categoryId: null,
                subcategoryId: null,
                name: '',
                promptsCount: 0,
                countries: [],
                loadingUsage: false,
                deleting: false,
              })
            }
            onConfirm={handleDeleteConfirm}
            categoryName={deleteModal.name}
            promptsCount={deleteModal.promptsCount}
            countries={deleteModal.countries}
            loadingUsage={deleteModal.loadingUsage}
            deleting={deleteModal.deleting}
          />
        )}

        {/* Subcategory Delete Confirmation Modal (Simple) */}
        {deleteModal.type === 'subcategory' && (
          <ConfirmModal
            isOpen={deleteModal.isOpen}
            onClose={() =>
              setDeleteModal({
                isOpen: false,
                type: 'category',
                categoryId: null,
                subcategoryId: null,
                name: '',
                promptsCount: 0,
                countries: [],
                loadingUsage: false,
              })
            }
            onConfirm={handleDeleteConfirm}
            title="Delete Subcategory"
            message={`Are you sure you want to delete "${deleteModal.name}"? This action cannot be undone.`}
            confirmText="Delete"
            cancelText="Cancel"
            type="danger"
          />
        )}

        {/* Reshuffle / Revert Confirmation Modal */}
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
          onConfirm={confirmModal.onConfirm}
          title={confirmModal.title}
          message={confirmModal.message}
          confirmText="Confirm"
          cancelText="Cancel"
          type="info"
        />
      </div>
    </AdminLayout>
  );
}
