'use client';

import { useState, useEffect, useRef } from 'react';
import { useAlbum } from '@/lib/hooks/useAlbum';
import AlbumGrid from '@/components/album/AlbumGrid';
import { Icons } from '@/config/icons';

interface AlbumPickerProps {
    value?: string;
    onChange: (url: string) => void;
    label?: string;
    required?: boolean;
}

export default function AlbumPicker({
    value,
    onChange,
    label = 'Select from Album',
    required = false
}: AlbumPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { images, loading, uploading, addImage, removeImage } = useAlbum();
    const modalRef = useRef<HTMLDivElement>(null);

    // ESC key close
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Backdrop click close
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
            setIsOpen(false);
        }
    };

    const handleSelect = (url: string) => {
        onChange(url);
        setIsOpen(false);
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange('');
    };

    // Filter images by search query
    const filteredImages = searchQuery.trim()
        ? images.filter(img =>
            img.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            img.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        : images;

    const isFiltered = searchQuery.trim().length > 0;

    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium text-primary font-heading mb-2">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            {/* Trigger */}
            <div
                onClick={() => !value && setIsOpen(true)}
                className={`
                    relative border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-4
                    transition-all duration-200 aspect-video w-full overflow-hidden
                    ${value
                        ? 'border-accent/40 bg-accent/5 cursor-default'
                        : 'border-primary/10 hover:border-accent/40 hover:bg-accent/5 cursor-pointer group'
                    }
                `}
            >
                {value ? (
                    <>
                        {/* Blurred Background */}
                        <img
                            src={value}
                            alt=""
                            className="absolute inset-0 w-full h-full object-cover blur-md opacity-90 scale-110"
                            aria-hidden="true"
                        />
                        {/* Main Preview Image */}
                        <img src={value} alt="Selected" className="absolute inset-0 w-full h-full object-contain" />
                        {/* Selected badge */}
                        <div className="relative z-10 flex flex-col items-center gap-1">
                            <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-primary shadow-lg ring-4 ring-accent/20">
                                <Icons.check size={20} strokeWidth={3} />
                            </div>
                            <span className="text-xs font-bold text-primary drop-shadow-md">Selected from Album</span>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-3 text-secondary transition-colors">
                        <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center group-hover:bg-accent/10 transition-colors">
                            <Icons.images size={24} className="group-hover:text-accent transition-colors" />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-semibold text-primary group-hover:text-accent transition-colors">Browse Album</p>
                            <p className="text-xs text-secondary">Pick a pre-uploaded image</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Action buttons below the image — only when an image is selected */}
            {value && (
                <div className="flex items-center gap-2 mt-2">
                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-accent/10 text-accent border border-accent/20 rounded-lg text-sm font-semibold hover:bg-accent/20 transition-all"
                    >
                        <Icons.refresh size={15} />
                        <span>Change Image</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleClear}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-secondary/10 text-secondary border border-secondary/20 rounded-lg text-sm font-semibold hover:bg-secondary/20 transition-all"
                    >
                        <Icons.close size={15} />
                        <span>Remove</span>
                    </button>
                </div>
            )}

            {/* Modal — matching Modal.tsx design system */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-9999 flex items-center justify-center bg-primary/50 backdrop-blur-sm p-4"
                    onClick={handleBackdropClick}
                >
                    <div
                        ref={modalRef}
                        className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-primary/10">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-accent/20 rounded-lg flex items-center justify-center">
                                    <Icons.images size={18} className="text-accent" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-primary font-heading">Pick from Album</h2>
                                    <p className="text-xs text-secondary font-body mt-0.5">
                                        {images.length} image{images.length !== 1 ? 's' : ''} available
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-background transition-colors"
                            >
                                <Icons.close size={20} className="text-primary" />
                            </button>
                        </div>

                        {/* Search bar */}
                        <div className="px-6 py-3 border-b border-primary/10 bg-background/50">
                            <div className="relative">
                                <Icons.search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
                                <input
                                    type="text"
                                    placeholder="Search images by name or tag..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-primary/10 rounded-lg text-primary placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all font-body"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-primary transition-colors"
                                    >
                                        <Icons.close size={14} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto px-6 py-4">
                            <AlbumGrid
                                images={filteredImages}
                                loading={loading}
                                uploading={uploading}
                                onAddImage={addImage}
                                onDeleteImage={removeImage}
                                onSelect={handleSelect}
                                selectedUrl={value}
                                isFiltered={isFiltered}
                                onClearFilters={() => setSearchQuery('')}
                                actualTotalCount={images.length}
                            />
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 border-t border-primary/10 bg-background/50 flex items-center justify-between rounded-b-lg">
                            <p className="text-sm text-secondary font-body">
                                {value ? '1 image selected' : 'No image selected'}
                            </p>
                            <div className="flex items-center gap-3">
                                {value && (
                                    <button
                                        onClick={() => { onChange(''); setIsOpen(false); }}
                                        className="px-4 py-2 text-sm font-semibold text-secondary border border-primary/10 rounded-lg hover:bg-background transition-all"
                                    >
                                        Clear Selection
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="px-6 py-2 bg-primary text-white rounded-lg font-semibold text-sm hover:bg-primary/90 transition-all"
                                >
                                    {value ? 'Confirm' : 'Cancel'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
