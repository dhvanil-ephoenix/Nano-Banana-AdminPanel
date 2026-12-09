'use client';

import { useState, useRef, useEffect } from 'react';
import { Icons } from '@/config/icons';
import ImageUpload, { ImageUploadRef } from '@/components/shared/ImageUpload';

interface AlbumImageModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: { file?: File, name: string, description: string, tags: string[] }) => Promise<void>;
    loading: boolean;
}

export default function AlbumImageModal({ isOpen, onClose, onSave, loading }: AlbumImageModalProps) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [tagInput, setTagInput] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [imageUrl, setImageUrl] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const imageUploadRef = useRef<ImageUploadRef>(null);

    useEffect(() => {
        if (isOpen) {
            setName('');
            setDescription('');
            setTagInput('');
            setTags([]);
            setImageUrl('');
            setFile(null);
        }
    }, [isOpen]);

    const handleAddTag = () => {
        const tag = tagInput.trim().toLowerCase();
        if (tag && !tags.includes(tag)) {
            setTags([...tags, tag]);
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(t => t !== tagToRemove));
    };

    const handleFileSelect = (selectedFile: File | null) => {
        setFile(selectedFile);
        if (selectedFile && !name) {
            // Auto-fill name from filename but remove extension
            const fileName = selectedFile.name.split('.').slice(0, -1).join('.');
            setName(fileName);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file && !imageUrl) return;

        await onSave({
            file: file || undefined,
            name: name || (file?.name || 'Untitled'),
            description,
            tags
        });

        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-primary/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                            <Icons.plus size={24} className="text-accent" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-primary font-heading">Add to Album</h2>
                            <p className="text-xs text-secondary font-body">Upload a new image and add metadata</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-secondary hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                    >
                        <Icons.close size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    <form id="album-add-form" onSubmit={handleSubmit} className="space-y-6">
                        {/* Image Upload Area */}
                        <ImageUpload
                            ref={imageUploadRef}
                            value={imageUrl}
                            onChange={setImageUrl}
                            onFileSelect={handleFileSelect}
                            folder="album"
                            required
                            label="Select Image"
                        />

                        {/* Metadata Fields */}
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-primary font-body mb-1.5 ml-1">
                                    Name <span className="text-secondary">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter image name"
                                    className="w-full px-4 py-3 bg-background border border-primary/10 rounded-xl text-sm font-body text-primary focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-primary font-body mb-1.5 ml-1">
                                    Description
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Add a brief description..."
                                    rows={3}
                                    className="w-full px-4 py-3 bg-background border border-primary/10 rounded-xl text-sm font-body text-primary focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all outline-none resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-primary font-body mb-1.5 ml-1">
                                    Tags
                                </label>
                                <div className="flex items-center gap-2 mb-3">
                                    <input
                                        type="text"
                                        value={tagInput}
                                        onChange={(e) => setTagInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddTag();
                                            }
                                        }}
                                        placeholder="Add a tag..."
                                        className="flex-1 px-4 py-2.5 bg-background border border-primary/10 rounded-xl text-sm font-body text-primary focus:border-accent transition-all outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddTag}
                                        className="px-4 py-2.5 bg-primary/5 text-primary rounded-xl font-semibold text-sm hover:bg-primary/10 transition-all"
                                    >
                                        Add
                                    </button>
                                </div>

                                {tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 p-3 bg-primary/5 rounded-xl border border-primary/5">
                                        {tags.map((tag, index) => (
                                            <span
                                                key={index}
                                                className="flex items-center gap-1.5 px-3 py-1 bg-white text-accent border border-accent/20 rounded-full text-xs font-semibold "
                                            >
                                                #{tag}
                                                <button
                                                    type="button"
                                                    onClick={() => removeTag(tag)}
                                                    className="hover:text-red-500 transition-colors"
                                                >
                                                    <Icons.close size={12} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-primary/5 bg-background/50 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 text-secondary font-semibold text-sm hover:text-primary transition-all"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        form="album-add-form"
                        type="submit"
                        disabled={loading || (!file && !imageUrl) || !name}
                        className={`
              flex items-center gap-2 px-8 py-2.5 bg-accent text-white rounded-xl font-bold text-sm shadow-lg shadow-accent/20 transition-all
              ${loading || (!file && !imageUrl) || !name ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-accent/30 active:scale-95'}
            `}
                    >
                        {loading ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                                <span>Saving...</span>
                            </>
                        ) : (
                            <>
                                <Icons.check size={18} />
                                <span>Add to Album</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
