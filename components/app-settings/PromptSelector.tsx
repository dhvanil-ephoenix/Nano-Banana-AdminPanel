'use client';

import { useState, useEffect } from 'react';
import { Icons } from '@/config/icons';
import { Prompt } from '@/lib/types/prompt.types';
import { getAllPrompts } from '@/lib/services/prompt.service';
import { getAllCategories } from '@/lib/services/category.service';
import { getImageUrl } from '@/lib/utils/image.utils';

interface PromptSelectorProps {
  onSelect: (prompt: Prompt) => void;
  onClose: () => void;
  selectedPromptIds?: string[];
}

export default function PromptSelector({
  onSelect,
  onClose,
  selectedPromptIds = [],
}: PromptSelectorProps) {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [filteredPrompts, setFilteredPrompts] = useState<Prompt[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterPrompts();
  }, [searchTerm, selectedCategory, prompts]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [promptsData, categoriesData] = await Promise.all([
        getAllPrompts(false),
        getAllCategories(false),
      ]);
      setPrompts(promptsData);
      setFilteredPrompts(promptsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPrompts = () => {
    let filtered = [...prompts];

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter((prompt) =>
        prompt.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((prompt) => prompt.categoryId === selectedCategory);
    }

    setFilteredPrompts(filtered);
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category?.name || 'Unknown';
  };

  const handleSelect = (prompt: Prompt) => {
    onSelect(prompt);
    onClose();
  };

  const isSelected = (promptId: string) => {
    return selectedPromptIds.includes(promptId);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-7xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-primary/10">
          <div>
            <h2 className="text-2xl font-bold text-primary font-heading">
              Select Prompt for Banner
            </h2>
            <p className="text-sm text-secondary font-body mt-1">
              Choose a prompt to display as banner image
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background rounded-lg transition-colors"
          >
            <Icons.close size={24} className="text-secondary" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-primary/10 space-y-4">
          {/* Search */}
          <div className="relative">
            <Icons.search
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search prompts by title..."
              className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-3">
            <Icons.filter size={20} className="text-secondary" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex-1 px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Prompts List */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
            </div>
          ) : filteredPrompts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Icons.images size={48} className="text-secondary/50 mb-4" />
              <p className="text-secondary font-body">No prompts found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {filteredPrompts.map((prompt) => (
                <div
                  key={prompt.id}
                  className={`group relative bg-background rounded-lg p-4 border transition-all cursor-pointer ${
                    isSelected(prompt.id)
                      ? 'border-accent bg-accent/5'
                      : 'border-primary/10 hover:border-accent hover:shadow-md'
                  }`}
                  onClick={() => !isSelected(prompt.id) && handleSelect(prompt)}
                >
                  {/* Image */}
                  <div className="relative w-full h-96 rounded-lg overflow-hidden bg-secondary/5 mb-3">
                    {getImageUrl(prompt.image) ? (
                      <img
                        src={getImageUrl(prompt.image)}
                        alt={prompt.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Icons.images size={32} className="text-secondary/50" />
                      </div>
                    )}
                    {isSelected(prompt.id) && (
                      <div className="absolute inset-0 bg-accent/20 flex items-center justify-center">
                        <div className="bg-accent text-white px-3 py-1 rounded-full text-sm font-semibold">
                          Already Selected
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-primary font-body line-clamp-2">
                      {prompt.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-secondary">
                      <Icons.categories size={14} />
                      <span>{getCategoryName(prompt.categoryId)}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-secondary">
                      <div className="flex items-center gap-1">
                        <Icons.heart size={14} />
                        <span>{prompt.likesCount || 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Icons.bookmark size={14} />
                        <span>{prompt.savesCount || 0}</span>
                      </div>
                      {prompt.isTrending && (
                        <div className="flex items-center gap-1 text-accent">
                          <Icons.trending size={14} />
                          <span>Trending</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Select Button */}
                  {!isSelected(prompt.id) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(prompt);
                      }}
                      className="absolute top-4 right-4 px-3 py-1.5 bg-accent text-white rounded-lg text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Select
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-primary/10 bg-background">
          <div className="flex items-center justify-between">
            <p className="text-sm text-secondary font-body">
              {filteredPrompts.length} prompt{filteredPrompts.length !== 1 ? 's' : ''} available
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-secondary text-white rounded-lg font-semibold hover:bg-secondary/90 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
