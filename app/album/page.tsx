'use client';

import { useAlbum } from '@/lib/hooks/useAlbum';
import AlbumGrid from '@/components/album/AlbumGrid';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import PageHeader from '@/components/album/list/PageHeader';
import SearchFilterBar from '@/components/album/list/SearchFilterBar';
import { exportAlbum } from '@/lib/utils/exportAlbum';

import { useRouter } from 'next/navigation';

export default function AlbumPage() {
    const router = useRouter();
    const {
        images,
        loading,
        uploading,
        addImage,
        removeImage,
        searchQuery,
        setSearchQuery,
        selectedTag,
        setSelectedTag,
        allTags,
        filteredAndSortedImages,
        hasActiveFilters,
        clearFilters
    } = useAlbum();

    const handleExport = (format: 'csv' | 'json') => {
        exportAlbum(format, { images: filteredAndSortedImages });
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
                <Breadcrumbs items={[{ label: 'Album' }]} />

                {/* Page Header */}
                <PageHeader
                    onAddImage={() => router.push('/album/add')}
                    onExport={handleExport}
                    totalImages={filteredAndSortedImages.length}
                />

                {/* Search and Filter Bar */}
                <SearchFilterBar
                    searchQuery={searchQuery}
                    selectedTag={selectedTag}
                    allTags={allTags}
                    hasActiveFilters={hasActiveFilters}
                    totalImages={images.length}
                    filteredCount={filteredAndSortedImages.length}
                    onSearchChange={setSearchQuery}
                    onTagChange={setSelectedTag}
                    onClearFilters={clearFilters}
                />

                {/* Album Content */}
                <div className="min-h-[500px]">
                    <AlbumGrid
                        images={filteredAndSortedImages}
                        loading={loading}
                        uploading={uploading}
                        onAddImage={addImage}
                        onDeleteImage={removeImage}
                        isFiltered={hasActiveFilters}
                        onClearFilters={clearFilters}
                        actualTotalCount={images.length}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
