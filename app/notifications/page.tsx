'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import LoadMoreButton from '@/components/shared/LoadMoreButton';
import { Icons } from '@/config/icons';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { getActiveNotificationTemplates } from '@/lib/services/notification-template.service';
import { getRecentPrompts } from '@/lib/services/prompt.service';
import { getRecentCategories } from '@/lib/services/category.service';
import { getRegularUsers } from '@/lib/services/user.service';
import {
  getSelectableUsers,
  SelectableUser,
  UserSelectionStatus,
} from '@/lib/services/user-selection.service';
import {
  NotificationTemplate,
  SendNotificationRequest,
} from '@/lib/types/notification.types';
import { Prompt } from '@/lib/types/prompt.types';
import { getImageUrl } from '@/lib/utils/image.utils';
import { Category } from '@/lib/types/category.types';
import { User } from '@/lib/types/user.types';

export default function NotificationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  // For smart selection
  const [recentPrompts, setRecentPrompts] = useState<Prompt[]>([]);
  const [recentCategories, setRecentCategories] = useState<Category[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Pagination & Search State
  const [promptSearch, setPromptSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [promptCursor, setPromptCursor] = useState<any>(null);
  const [categoryCursor, setCategoryCursor] = useState<any>(null);
  const [hasMorePrompts, setHasMorePrompts] = useState(true);
  const [hasMoreCategories, setHasMoreCategories] = useState(true);
  const [loadingMorePrompts, setLoadingMorePrompts] = useState(false);
  const [loadingMoreCategories, setLoadingMoreCategories] = useState(false);

  // For user selection
  const [sendToAll, setSendToAll] = useState(true);
  const [users, setUsers] = useState<SelectableUser[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [activeUserTab, setActiveUserTab] = useState<UserSelectionStatus>('valid');

  // Load templates from Firestore
  useEffect(() => {
    loadTemplates();
    loadAllCategories();
  }, []);

  useEffect(() => {
    // Only load initial data when a template is selected
    if (selectedTemplate) {
      if (selectedTemplate.type === 'new_prompt') {
        loadPrompts(true);
      } else if (selectedTemplate.type === 'new_category') {
        loadCategories(true);
      }
    }
  }, [selectedTemplate]);

  // Debounced search handlers
  useEffect(() => {
    if (selectedTemplate?.type === 'new_prompt') {
      const delayFn = setTimeout(() => {
        loadPrompts(true);
      }, 500);
      return () => clearTimeout(delayFn);
    }
  }, [promptSearch]);

  useEffect(() => {
    if (selectedTemplate?.type === 'new_category') {
      const delayFn = setTimeout(() => {
        loadCategories(true);
      }, 500);
      return () => clearTimeout(delayFn);
    }
  }, [categorySearch]);

  const loadAllCategories = async () => {
    try {
      const { categories } = await getRecentCategories(100); // Get all categories
      setAllCategories(categories);
    } catch (error) {
      console.error('Error loading all categories:', error);
    }
  };

  const getCategoryNameById = (categoryId: string): string => {
    const category = allCategories.find(cat => cat.id === categoryId);
    return category?.name || '';
  };

  const loadTemplates = async () => {
    try {
      setLoadingTemplates(true);
      const fetchedTemplates = await getActiveNotificationTemplates();

      // Sort templates by creation date (oldest first)
      const sortedTemplates = fetchedTemplates.sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() || 0;
        const bTime = b.createdAt?.toMillis?.() || 0;
        return aTime - bTime; // Ascending order (oldest first)
      });

      setTemplates(sortedTemplates);

      if (sortedTemplates.length > 0) {
        setSelectedTemplate(sortedTemplates[0]);
        initializeFormData(sortedTemplates[0]);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      showToast('Failed to load notification templates', 'error');
    } finally {
      setLoadingTemplates(false);
    }
  };

  const loadPrompts = async (reset = false) => {
    try {
      if (reset) {
        setLoadingPrompts(true);
        setPromptCursor(null);
        setHasMorePrompts(true);
      } else {
        setLoadingMorePrompts(true);
      }

      const currentCursor = reset ? null : promptCursor;
      const { prompts, lastDoc } = await getRecentPrompts(5, currentCursor, promptSearch);

      if (reset) {
        setRecentPrompts(prompts);
      } else {
        setRecentPrompts(prev => [...prev, ...prompts]);
      }

      setPromptCursor(lastDoc);
      setHasMorePrompts(prompts.length === 5);
    } catch (error) {
      console.error('Error loading prompts:', error);
      showToast('Failed to load recent prompts', 'error');
    } finally {
      setLoadingPrompts(false);
      setLoadingMorePrompts(false);
    }
  };

  const loadCategories = async (reset = false) => {
    try {
      if (reset) {
        setLoadingCategories(true);
        setCategoryCursor(null);
        setHasMoreCategories(true);
      } else {
        setLoadingMoreCategories(true);
      }

      const currentCursor = reset ? null : categoryCursor;
      const { categories, lastDoc } = await getRecentCategories(5, currentCursor, categorySearch);

      if (reset) {
        setRecentCategories(categories);
      } else {
        setRecentCategories(prev => [...prev, ...categories]);
      }

      setCategoryCursor(lastDoc);
      setHasMoreCategories(categories.length === 5);
    } catch (error) {
      console.error('Error loading categories:', error);
      showToast('Failed to load recent categories', 'error');
    } finally {
      setLoadingCategories(false);
      setLoadingMoreCategories(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);

      // Determine preference type based on selected template
      let prefType: 'imageGeneration' | 'contentUpdate' = 'contentUpdate';
      if (selectedTemplate?.type === 'new_prompt' || selectedTemplate?.type === 'new_category') {
        prefType = 'contentUpdate';
      }
      // Note: Add more mappings if needed

      const selectableUsers = await getSelectableUsers(prefType);
      setUsers(selectableUsers);

      // Clear selections that are no longer valid
      setSelectedUsers(prev => prev.filter(id =>
        selectableUsers.find(u => u.id === id && u.selectionStatus === 'valid')
      ));
    } catch (error) {
      console.error('Error loading selectable users:', error);
      showToast('Failed to load users', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  // Always load users when template type changes
  useEffect(() => {
    loadUsers();
  }, [selectedTemplate?.type]);

  // Handle sendToAll changes - auto select/deselect all valid users
  useEffect(() => {
    if (sendToAll && users.length > 0) {
      const allValidIds = users
        .filter(u => u.selectionStatus === 'valid')
        .map(u => u.id);
      setSelectedUsers(allValidIds);
    }
  }, [sendToAll, users]);

  const getCombinedFields = (template: NotificationTemplate) => {
    const definedFieldsMap = new Map<string, any>();
    template.fields.forEach(f => definedFieldsMap.set(f.name, f));

    // Extract variables from title and body (excluding conditionals like {{#var}} and {{/var}})
    const extractVars = (text: string) => {
      if (!text) return [];
      const regex = /\{\{([^#\/\}]+)\}\}/g;
      const matches = text.match(regex) || [];
      return matches.map(v => v.replace(/[{}]/g, '').trim());
    };

    const titleVars = extractVars(template.title);
    const bodyVars = extractVars(template.body);

    // Order: title variables first, then body variables
    const orderedVarNames = Array.from(new Set([...titleVars, ...bodyVars]));

    const finalFields: any[] = [];
    const addedFields = new Set<string>();

    // 1. Add fields based on their appearance in title then body
    orderedVarNames.forEach(v => {
      // If we already have a definition for this variable, use it
      if (definedFieldsMap.has(v)) {
        if (!addedFields.has(v)) {
          finalFields.push(definedFieldsMap.get(v));
          addedFields.add(v);
        }
      } else {
        // Generate a simple text field for variables without explicit definitions
        if (!addedFields.has(v)) {
          finalFields.push({
            name: v,
            label: v.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
            type: 'text',
            required: true,
            placeholder: `Enter ${v.replace(/_/g, ' ')}...`
          });
          addedFields.add(v);
        }
      }
    });

    // 2. Add any remaining fields that were explicitly defined but not found in title/body templates
    template.fields.forEach(f => {
      // Skip rendering the vestigial "message" field if it's not actually used in the template body/title
      if (!addedFields.has(f.name) && f.name !== 'message') {
        finalFields.push(f);
        addedFields.add(f.name);
      }
    });

    // 3. If the template body is completely empty, add a custom message textarea so the sender can provide the body
    if (!template.body || template.body.trim() === '') {
      if (!addedFields.has('customMessage')) {
        finalFields.push({
          name: 'customMessage',
          label: 'Message',
          type: 'textarea',
          required: true,
          placeholder: 'Enter your custom message...',
          helpText: 'This template has an empty body, so you can write a fully custom message here.'
        });
        addedFields.add('customMessage');
      }
    }

    return finalFields;
  };

  const initializeFormData = (template: NotificationTemplate) => {
    const initialData: Record<string, string> = {};
    const combinedFields = getCombinedFields(template);
    combinedFields.forEach(field => {
      initialData[field.name] = '';
    });
    setFormData(initialData);
    setSelectedPrompt(null);
    setSelectedCategory(null);
  };

  const handleTemplateSelect = (template: NotificationTemplate) => {
    setSelectedTemplate(template);
    initializeFormData(template);
  };

  const handlePromptSelect = (prompt: Prompt) => {
    setSelectedPrompt(prompt);
    // Auto-fill form data with category name from prompt
    const categoryName = getCategoryNameById(prompt.categoryId);
    setFormData({
      promptId: prompt.id,
      promptTitle: prompt.title,
      promptImageUrl: getImageUrl(prompt.image) || '',
      categoryName: categoryName,
    });
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    // Auto-fill form data
    setFormData({
      categoryId: category.id,
      categoryName: category.name,
      categoryIcon: getImageUrl(category.image) || '',
    });
  };

  const handleFieldChange = (fieldName: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleUserToggle = (userId: string) => {
    const isCurrentlySelected = selectedUsers.includes(userId);
    const allValidUsers = users.filter(u => u.selectionStatus === 'valid');

    if (isCurrentlySelected) {
      // Unchecking
      setSelectedUsers(prev => prev.filter(id => id !== userId));
      if (sendToAll) {
        setSendToAll(false);
      }
    } else {
      // Checking
      const nextSelected = [...selectedUsers, userId];
      setSelectedUsers(nextSelected);
      if (!sendToAll && nextSelected.length === allValidUsers.length && allValidUsers.length > 0) {
        setSendToAll(true);
      }
    }
  };

  const handleSelectAllUsers = () => {
    const allValidUsers = users.filter(u => u.selectionStatus === 'valid');
    const allValidIds = allValidUsers.map(u => u.id);

    if (selectedUsers.length === allValidIds.length && allValidIds.length > 0) {
      // If everyone is selected, deselect all
      setSelectedUsers([]);
      if (sendToAll) {
        setSendToAll(false);
      }
    } else {
      // Select all valid
      setSelectedUsers(allValidIds);
      if (!sendToAll) {
        setSendToAll(true);
      }
    }
  };

  // Filter users based on search query
  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  // Group users by selection status
  const validUsers = filteredUsers.filter(u => u.selectionStatus === 'valid');
  const inactiveUsers = filteredUsers.filter(u => u.selectionStatus === 'inactive');
  const optedOutUsers = filteredUsers.filter(u => u.selectionStatus === 'opted_out');
  const noDeviceUsers = filteredUsers.filter(u => u.selectionStatus === 'no_device');

  const usersInActiveTab =
    activeUserTab === 'valid' ? validUsers :
      activeUserTab === 'inactive' ? inactiveUsers :
        activeUserTab === 'opted_out' ? optedOutUsers :
          noDeviceUsers;

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('You must be logged in to send notifications', 'error');
      return;
    }

    if (!selectedTemplate) {
      showToast('Please select a notification template', 'error');
      return;
    }

    // Validate required fields
    const combinedFields = getCombinedFields(selectedTemplate);
    const missingFields = combinedFields
      .filter(field => field.required && !formData[field.name]?.trim())
      .map(field => field.label);

    if (missingFields.length > 0) {
      showToast(`Please fill in required fields: ${missingFields.join(', ')}`, 'error');
      return;
    }

    // Validate user selection if not sending to all
    if (!sendToAll && selectedUsers.length === 0) {
      showToast('Please select at least one user', 'error');
      return;
    }

    try {
      setSending(true);

      const request: SendNotificationRequest = {
        templateId: selectedTemplate.id,
        data: formData,
        targetUsers: selectedUsers,
      };

      const response = await fetch('/api/notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const result = await response.json();

      if (result.success) {
        showToast(
          `Notification sent successfully! ${result.successCount} of ${result.totalDevices} devices notified`,
          'success'
        );
        // Reset form
        initializeFormData(selectedTemplate);
      } else {
        showToast(result.message || 'Failed to send notification', 'error');
      }
    } catch (error: any) {
      console.error('Error sending notification:', error);
      showToast(error.message || 'Failed to send notification', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleCancel = () => {
    router.push('/');
  };

  const getPreviewText = () => {
    if (!selectedTemplate) return { title: '', body: '' };

    let title = selectedTemplate.title || '';
    let body = selectedTemplate.body || formData.customMessage || '';

    Object.keys(formData).forEach(key => {
      const value = formData[key] || `[${key}]`;
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      title = title.replace(new RegExp(`{{\\s*${escapedKey}\\s*}}`, 'g'), value);

      // Only replace variables in body if it's a template body (customMessage shouldn't be parsed for {{vars}})
      if (selectedTemplate.body) {
        body = body.replace(new RegExp(`{{\\s*${escapedKey}\\s*}}`, 'g'), value);
      }
    });

    Object.keys(formData).forEach(key => {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const conditionalRegex = new RegExp(`{{\\s*#${escapedKey}\\s*}}(.*?){{\\s*/${escapedKey}\\s*}}`, 'gs');

      if (selectedTemplate.body) {
        body = body.replace(conditionalRegex, (match, content) => {
          const innerRegex = new RegExp(`{{\\s*${escapedKey}\\s*}}`, 'g');
          return formData[key] ? content.replace(innerRegex, formData[key]) : '';
        });
      }
    });

    title = title.replace(/{{\s*#.*?\s*}}/g, '').replace(/{{\s*\/.*?\s*}}/g, '').replace(/{{\s*[^#\/{}]+?\s*}}/g, '');
    body = body.replace(/{{\s*#.*?\s*}}/g, '').replace(/{{\s*\/.*?\s*}}/g, '').replace(/{{\s*[^#\/{}]+?\s*}}/g, '');

    return { title: title.trim(), body: body.trim() };
  };

  if (loadingTemplates) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  const preview = getPreviewText();

  return (
    <AdminLayout>
      <div className="w-full">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Notifications', href: '/notifications' },
            { label: 'Send Notification' }
          ]}
        />

        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Dashboard</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Send Notifications
          </h1>
          <p className="text-secondary mt-2 font-body">
            Send push notifications to users via Firebase Cloud Messaging
          </p>
        </div>

        <div className="bg-white rounded-lg border border-primary/10 p-8">
          <form onSubmit={handleSendNotification} className="space-y-6">
            {/* Template Selection */}
            <div>
              <label className="block text-sm font-semibold text-primary mb-2 font-body">
                Notification Template <span className="text-secondary-500">*</span>
              </label>
              <ul className="items-center w-full text-sm font-medium text-primary bg-background border border-primary/10 rounded-lg sm:flex">
                {templates.map((template, index) => {
                  const isSelected = selectedTemplate?.id === template.id;

                  return (
                    <li
                      key={template.id}
                      className={`w-full ${index < templates.length - 1 ? 'border-b border-primary/10 sm:border-b-0 sm:border-r' : ''
                        }`}
                    >
                      <div className="flex items-center ps-3">
                        <input
                          id={`template-${template.id}`}
                          type="radio"
                          value={template.id}
                          name="notificationTemplate"
                          checked={isSelected}
                          onChange={() => handleTemplateSelect(template)}
                          className="w-4 h-4 border-2 border-primary/30 bg-white rounded-full appearance-none cursor-pointer checked:bg-accent checked:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none transition-all"
                        />
                        <label
                          htmlFor={`template-${template.id}`}
                          className="w-full py-3 select-none ms-2 text-sm font-medium text-primary cursor-pointer font-body"
                        >
                          {template.name}
                        </label>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Smart Selection for New Prompt */}
            {selectedTemplate?.type === 'new_prompt' && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-semibold text-primary font-body">
                    Select Recent Prompt <span className="text-secondary-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Search prompts..."
                    value={promptSearch}
                    onChange={(e) => setPromptSearch(e.target.value)}
                    className="px-3 py-1 text-sm border border-primary/10 rounded-md focus:ring-accent focus:border-accent w-64 text-primary bg-background"
                  />
                </div>
                {loadingPrompts && recentPrompts.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
                  </div>
                ) : recentPrompts.length === 0 ? (
                  <div className="p-4 bg-background rounded-lg text-center">
                    <p className="text-sm text-secondary">No recent prompts found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto pr-2">
                      {recentPrompts.map((prompt) => (
                        <button
                          key={prompt.id}
                          type="button"
                          onClick={() => handlePromptSelect(prompt)}
                          className={`p-4 rounded-lg border-2 transition-all text-left flex items-center gap-4 ${selectedPrompt?.id === prompt.id
                            ? 'border-accent bg-accent/10'
                            : 'border-primary/10 hover:border-accent/50'
                            }`}
                        >
                          {getImageUrl(prompt.image) && (
                            <img
                              src={getImageUrl(prompt.image)!}
                              alt={prompt.title}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-semibold text-primary">{prompt.title}</h4>
                            <p className="text-xs text-secondary mt-1">ID: {prompt.id}</p>
                            <p className="text-xs text-secondary mt-1 line-clamp-1">{prompt.prompt}</p>
                          </div>
                          {selectedPrompt?.id === prompt.id && (
                            <Icons.check size={20} className="text-accent" />
                          )}
                        </button>
                      ))}
                    </div>
                    {hasMorePrompts && (
                      <div className="flex justify-center mt-4">
                        <LoadMoreButton
                          onClick={() => loadPrompts(false)}
                          loading={loadingMorePrompts}
                          className="w-full px-4 py-2 text-sm font-medium text-accent bg-accent/5 border border-accent/20 rounded-md hover:bg-accent/10 disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center space-x-2"
                          spinnerColor="border-accent"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Smart Selection for New Category */}
            {selectedTemplate?.type === 'new_category' && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-semibold text-primary font-body">
                    Select Recent Category <span className="text-secondary-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Search categories..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    className="px-3 py-1 text-sm border border-primary/10 rounded-md focus:ring-accent focus:border-accent w-64 text-primary bg-background"
                  />
                </div>
                {loadingCategories && recentCategories.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
                  </div>
                ) : recentCategories.length === 0 ? (
                  <div className="p-4 bg-background rounded-lg text-center">
                    <p className="text-sm text-secondary">No recent categories found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                      {recentCategories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => handleCategorySelect(category)}
                          className={`p-4 rounded-lg border-2 transition-all text-left flex items-center gap-4 ${selectedCategory?.id === category.id
                            ? 'border-accent bg-accent/10'
                            : 'border-primary/10 hover:border-accent/50'
                            }`}
                        >
                          {getImageUrl(category.image) && (
                            <img
                              src={getImageUrl(category.image)!}
                              alt={category.name}
                              className="w-12 h-12 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-semibold text-primary">{category.name}</h4>
                            <p className="text-xs text-secondary mt-1">ID: {category.id}</p>
                          </div>
                          {selectedCategory?.id === category.id && (
                            <Icons.check size={20} className="text-accent" />
                          )}
                        </button>
                      ))}
                    </div>
                    {hasMoreCategories && (
                      <div className="flex justify-center mt-4">
                        <LoadMoreButton
                          onClick={() => loadCategories(false)}
                          loading={loadingMoreCategories}
                          className="w-full px-4 py-2 text-sm font-medium text-accent bg-accent/5 border border-accent/20 rounded-md hover:bg-accent/10 disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center space-x-2"
                          spinnerColor="border-accent"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Dynamic Form Fields (only for general template or manual override) */}
            {selectedTemplate && selectedTemplate.type === 'general' && (
              <div className="space-y-4">
                {getCombinedFields(selectedTemplate).map((field) => (
                  <div key={field.name}>
                    <label
                      htmlFor={field.name}
                      className="block text-sm font-semibold text-primary font-body mb-2"
                    >
                      {field.label} {field.required && <span className="text-secondary-500">*</span>}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        id={field.name}
                        value={formData[field.name] || ''}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        placeholder={field.placeholder}
                        rows={4}
                        className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                      />
                    ) : (
                      <input
                        id={field.name}
                        type={field.type === 'url' ? 'url' : 'text'}
                        value={formData[field.name] || ''}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                      />
                    )}
                    {field.helpText && (
                      <p className="text-xs text-secondary mt-1">{field.helpText}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Preview Section */}
            {selectedTemplate && (
              <div className="p-4 bg-background rounded-lg border border-primary/10">
                <h3 className="text-sm font-semibold text-primary mb-3">Notification Preview</h3>
                <div className="bg-white rounded-lg border border-primary/10 p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
                      <Icons.bell size={20} className="text-accent" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-primary text-sm">
                        {preview.title || 'Notification title will appear here...'}
                      </h4>
                      <p className="text-sm text-secondary mt-1">
                        {preview.body || 'Notification message will appear here...'}
                      </p>
                    </div>
                    {/* Image Preview on Right */}
                    {(formData.promptImageUrl || formData.categoryIcon) && (
                      <div className="shrink-0">
                        <img
                          src={formData.promptImageUrl || formData.categoryIcon}
                          alt="Notification image"
                          className="w-16 h-16 rounded-lg border border-primary/10 object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* User Selection */}
            <div>
              <label className="block text-sm font-semibold text-primary mb-2 font-body">
                Send To <span className="text-secondary-500">*</span>
              </label>
              <ul className="items-center w-full text-sm font-medium text-primary bg-background border border-primary/10 rounded-lg sm:flex">
                <li className="w-full border-b border-primary/10 sm:border-b-0 sm:border-r">
                  <button
                    type="button"
                    onClick={() => setSendToAll(true)}
                    className="w-full flex items-center ps-3 py-3 cursor-pointer hover:bg-primary/5 transition-colors"
                  >
                    <div className={`w-4 h-4 border-2 rounded-full flex items-center justify-center transition-all ${sendToAll
                      ? 'bg-accent border-accent'
                      : 'border-primary/30 bg-white'
                      }`}>
                      {sendToAll && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <span className="ms-2 text-sm font-medium text-primary font-body flex items-center gap-2">
                      <Icons.users size={16} className="text-accent" />
                      Send to All Users
                    </span>
                  </button>
                </li>
                <li className="w-full">
                  <button
                    type="button"
                    onClick={() => setSendToAll(false)}
                    className="w-full flex items-center ps-3 py-3 cursor-pointer hover:bg-primary/5 transition-colors"
                  >
                    <div className={`w-4 h-4 border-2 rounded-full flex items-center justify-center transition-all ${!sendToAll
                      ? 'bg-accent border-accent'
                      : 'border-primary/30 bg-white'
                      }`}>
                      {!sendToAll && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <span className="ms-2 text-sm font-medium text-primary font-body flex items-center gap-2">
                      <Icons.user size={16} className="text-accent" />
                      Send to Selected Users
                    </span>
                  </button>
                </li>
              </ul>
            </div>

            {/* User Selection List */}
            <div className="border border-primary/10 rounded-lg p-4">
              {loadingUsers ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
                </div>
              ) : (
                <>
                  {/* Search */}
                  <div className="mb-4">
                    <div className="relative">
                      <Icons.search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
                      <input
                        type="text"
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        placeholder="Search users by name or email..."
                        className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                      />
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-primary/10 mb-4 overflow-x-auto no-scrollbar">
                    {[
                      { id: 'valid', label: 'Valid Recipients', count: validUsers.length, icon: Icons.check, color: 'text-green-500' },
                      { id: 'inactive', label: 'Inactive Users', count: inactiveUsers.length, icon: Icons.clock, color: 'text-orange-500' },
                      { id: 'opted_out', label: 'Opted Out', count: optedOutUsers.length, icon: Icons.bellOff, color: 'text-red-500' },
                      { id: 'no_device', label: 'No Device', count: noDeviceUsers.length, icon: Icons.smartphone, color: 'text-secondary' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveUserTab(tab.id as UserSelectionStatus)}
                        className={`flex items-center whitespace-nowrap gap-2 px-4 py-3 border-b-2 transition-all font-body text-sm ${activeUserTab === tab.id
                          ? 'border-accent text-primary'
                          : 'border-transparent text-secondary hover:text-primary hover:bg-primary/5'
                          }`}
                      >
                        <tab.icon size={16} className={activeUserTab === tab.id ? tab.color : 'text-secondary'} />
                        <span>{tab.label}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeUserTab === tab.id ? 'bg-accent/20 text-accent' : 'bg-primary/5 text-secondary'
                          }`}>
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Select All (Only in Valid tab) */}
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-primary/10">
                    <label
                      className={`flex items-center gap-2 ${activeUserTab === 'valid' ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                        }`}
                    >
                      <input
                        type="checkbox"
                        checked={
                          activeUserTab === 'valid' &&
                          selectedUsers.length === validUsers.length &&
                          validUsers.length > 0
                        }
                        onChange={handleSelectAllUsers}
                        className={`w-4 h-4 text-accent border-primary/20 rounded focus:ring-accent`}
                      />
                      <span className="text-sm font-semibold text-primary">
                        {activeUserTab === 'valid' ? `Select All Valid (${validUsers.length})` : `List: ${activeUserTab.replace('_', ' ')}`}
                      </span>
                    </label>
                    <span className="text-sm text-secondary">
                      {selectedUsers.length} selected
                    </span>
                  </div>

                  {/* User List */}
                  <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
                    {usersInActiveTab.length === 0 ? (
                      <p className="text-sm text-secondary text-center py-8">
                        No users in this category
                      </p>
                    ) : (
                      usersInActiveTab.map((u) => {
                        const isSelectionValid = u.selectionStatus === 'valid';
                        const isChecked = selectedUsers.includes(u.id);
                        const isDisabled = !isSelectionValid;

                        return (
                          <label
                            key={u.id}
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isSelectionValid && !sendToAll ? 'hover:bg-background cursor-pointer' : 'bg-black/5'
                              } ${!isSelectionValid ? 'opacity-70' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => !isDisabled && handleUserToggle(u.id)}
                              disabled={isDisabled}
                              className={`w-4 h-4 text-accent border-primary/20 rounded focus:ring-accent ${isDisabled ? 'cursor-not-allowed' : ''
                                }`}
                            />
                            <div className="flex-1 min-w-0 flex items-center justify-between gap-3">
                              <div className="flex flex-col min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-medium text-primary truncate">{u.name || 'Unknown'}</p>
                                </div>
                                <p className="text-xs text-secondary truncate">{u.email}</p>
                              </div>
                              {!isSelectionValid && (
                                <div className="shrink-0">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary/10 text-secondary uppercase tracking-wider">
                                    {u.statusReason}
                                  </span>
                                </div>
                              )}
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-primary/10">
              <button
                type="button"
                onClick={handleCancel}
                disabled={sending}
                className="px-6 py-3 text-sm font-medium text-primary bg-background hover:bg-primary/5 rounded-lg transition-all border border-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending || !selectedTemplate ||
                  (selectedTemplate.type === 'new_prompt' && !selectedPrompt) ||
                  (selectedTemplate.type === 'new_category' && !selectedCategory)}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Icons.send size={20} />
                    <span>
                      {sendToAll
                        ? 'Send Notification'
                        : `Send to ${selectedUsers.length} User${selectedUsers.length !== 1 ? 's' : ''}`
                      }
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
