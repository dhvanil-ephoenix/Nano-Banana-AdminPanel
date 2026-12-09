import { Icons } from '@/config/icons';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: keyof typeof Icons;
}

export interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

export interface NavGroup {
  id: string;
  label: string;
  icon: keyof typeof Icons;
  sections: NavSection[];
}

export const navigationData: NavGroup[] = [
  {
    id: 'view',
    label: 'View',
    icon: 'panelsTopLeft',
    sections: [
      {
        id: 'view-overview',
        title: 'Overview',
        items: [
          { id: 'dashboard', label: 'Dashboard', href: '/', icon: 'home' },
          { id: 'profile', label: 'My Profile', href: '/profile', icon: 'user' },
          { id: 'developer-guide', label: 'Developer Guide', href: '/developer-guide', icon: 'file' },
        ],
      },
    ],
  },
  {
    id: 'add',
    label: 'Add',
    icon: 'plus',
    sections: [
      {
        id: 'add-content',
        title: 'Content',
        items: [
          { id: 'add-featured-prompt', label: 'Add Featured Prompt', href: '/featured-prompts/add', icon: 'star' },
          { id: 'add-prompt', label: 'Add Prompt', href: '/prompts/add', icon: 'wand' },
          { id: 'import-prompts', label: 'Import Prompts', href: '/prompts/import', icon: 'upload' },
          { id: 'add-category', label: 'Add Category', href: '/categories/add', icon: 'categories' },
          { id: 'add-country', label: 'Add Country', href: '/countries/add', icon: 'globe' },
          { id: 'add-image', label: 'Add Album Image', href: '/album/add', icon: 'images' },
        ],
      },
      {
        id: 'add-system',
        title: 'System Setup',
        items: [
          { id: 'add-user', label: 'Add User', href: '/users/add', icon: 'users' },
          { id: 'add-notification-template', label: 'Add Notification Template', href: '/templates/add', icon: 'bell' },
        ],
      },
    ],
  },
  {
    id: 'view-edit',
    label: 'View & Edit',
    icon: 'list',
    sections: [
      {
        id: 'view-edit-content',
        title: 'Content Libraries',
        items: [
          { id: 'manage-featured-prompts', label: 'Featured Prompts', href: '/featured-prompts', icon: 'star' },
          { id: 'manage-prompts', label: 'Prompt Library', href: '/prompts', icon: 'wand' },
          { id: 'manage-categories', label: 'Category Library', href: '/categories', icon: 'categories' },
          { id: 'manage-countries', label: 'Country Library', href: '/countries', icon: 'globe' },
          { id: 'manage-album', label: 'Album Library', href: '/album', icon: 'bookImage' },
        ],
      },
    ],
  },
  {
    id: 'visual-relationship',
    label: 'Visual Relationship',
    icon: 'chart',
    sections: [
      {
        id: 'visual-main',
        title: 'Visualizations',
        items: [
          { id: 'visuals-prompt-categories', label: 'Prompts-Categories Relation', href: '/visuals-prompt-categories', icon: 'chart' },
        ],
      },
    ],
  },
  {
    id: 'users',
    label: 'Users',
    icon: 'users',
    sections: [
      {
        id: 'users-main',
        title: 'User Management',
        items: [
          { id: 'users-list', label: 'Users', href: '/users', icon: 'users' },
          { id: 'devices-list', label: 'User Devices', href: '/devices', icon: 'smartphone' },
        ],
      },
      {
        id: 'users-activity',
        title: 'User Activity',
        items: [
          { id: 'user-generations', label: 'User Generations', href: '/user-generations', icon: 'gallery' },
        ],
      },
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'bell',
    sections: [
      {
        id: 'notifications-main',
        title: 'Delivery',
        items: [
          { id: 'notifications-home', label: 'Notification Center', href: '/notifications', icon: 'bell' },
          { id: 'notifications-history', label: 'Notification History', href: '/notifications/history', icon: 'clock' },
          { id: 'notifications-templates', label: 'Template Center', href: '/notifications/templates', icon: 'folder' },
        ],
      },
      {
        id: 'notification-templates',
        title: 'Template Authoring',
        items: [
          { id: 'template-list', label: 'Template Library', href: '/templates', icon: 'folder' },
          { id: 'template-guide', label: 'Template Guide', href: '/templates/guide', icon: 'fileText' },
        ],
      },
    ],
  },
  {
    id: 'subscription',
    label: 'Subscription',
    icon: 'subscriptionPlan',
    sections: [
      {
        id: 'subscription-main',
        title: 'Subscriptions',
        items: [
          { id: 'subscription-plan', label: 'Subscription Plan', href: '/subscription-plan', icon: 'subscriptionPlan' },
          { id: 'subscription-add', label: 'Add Subscription Plan', href: '/subscription-plan/add', icon: 'plus' },
          { id: 'subscription-users', label: 'User Subscription', href: '/user-subscription', icon: 'userSubscription' },
        ],
      },
      {
        id: 'topup-main',
        title: 'Topup Plans',
        items: [
          { id: 'topup-plan', label: 'Topup Plans', href: '/topup-plan', icon: 'topupPlan' },
          { id: 'topup-plan-add', label: 'Add Topup Plan', href: '/topup-plan/add', icon: 'plus' },
          { id: 'topup-users', label: 'User Topups', href: '/user-topup', icon: 'userTopup' },
        ],
      },
      {
        id: 'offer-main',
        title: 'Offer Plans',
        items: [
          { id: 'offer-plan', label: 'Offer Plans', href: '/offer-plan', icon: 'topupPlan' },
          { id: 'offer-plan-add', label: 'Add Offer Plan', href: '/offer-plan/add', icon: 'plus' },
        ],
      },
    ],
  },
  {
    id: 'app-settings',
    label: 'App Settings',
    icon: 'appSettings',
    sections: [
      {
        id: 'app-settings-main',
        title: 'Core Config',
        items: [
          { id: 'app-settings-home', label: 'Settings Dashboard', href: '/app-settings', icon: 'appSettings' },
          { id: 'app-settings-general', label: 'Core Configuration', href: '/app-settings/general', icon: 'appSettings' },
          { id: 'app-settings-models', label: 'AI Models', href: '/app-settings/models', icon: 'cpu' },
          { id: 'app-settings-image', label: 'Image Config', href: '/app-settings/image-config', icon: 'images' },
          { id: 'app-settings-security', label: 'Security', href: '/app-settings/security', icon: 'shield' },
        ],
      },
      {
        id: 'app-settings-content',
        title: 'Content',
        items: [
          { id: 'app-settings-content-legal', label: 'Content & Legal', href: '/app-settings/content', icon: 'fileText' },
          { id: 'app-settings-banners', label: 'Banners', href: '/app-settings/banners', icon: 'images' },
          { id: 'app-settings-theme', label: 'Theme Colors', href: '/settings/theme', icon: 'palette' },
          { id: 'app-settings-theme-add', label: 'Add Theme Color', href: '/settings/theme/add', icon: 'plus' },
        ],
      },
      {
        id: 'admin-activity',
        title: 'Admin Activity',
        items: [
          { id: 'try-prompt-history', label: 'Try Prompt History', href: '/try-prompt-history', icon: 'clock' },
          { id: 'app-settings-activity', label: 'Activity Log', href: '/app-settings-activity', icon: 'clock' },
        ],
      },
    ],
  },
  {
    id: 'review-rating',
    label: 'Review & Ratings System',
    icon: 'feedback',
    sections: [
      // {
      //   id: 'old-feedback',
      //   title: 'Old Feedback',
      //   items: [
      //     { id: 'feedback-list', label: 'Feedback', href: '/feedback', icon: 'feedback' },
      //   ],
      // },
      {
        id: 'review-rating-main',
        title: 'Review-Rating',
        items: [
          { id: 'feedback-system', label: 'Feedback System', href: '/feedback-system', icon: 'feedback_2' },
          { id: 'feedback-groups', label: 'Feedback Groups', href: '/feedback-system/groups', icon: 'layers' },
          { id: 'feedback-types', label: 'Feedback Types', href: '/feedback-system/types', icon: 'tag' },
        ],
      },
      {
        id: 'analytics-main',
        title: 'Insights',
        items: [
          { id: 'feedback-analytics', label: 'Feedback Analytics', href: '/feedback-system/analytics', icon: 'chart' },
        ],
      },
    ],
  },
  {
    id: 'trash',
    label: 'Trash',
    icon: 'trash',
    sections: [
      {
        id: 'trash-content',
        title: 'Content Trash',
        items: [
          { id: 'trash-featured-prompts', label: 'Featured Prompts Trash', href: '/featured-prompts/trash', icon: 'trash' },
          { id: 'trash-prompts', label: 'Prompts Trash', href: '/prompts/trash', icon: 'trash' },
          { id: 'trash-categories', label: 'Categories Trash', href: '/categories/trash', icon: 'trash' },
          { id: 'trash-countries', label: 'Countries Trash', href: '/countries/trash', icon: 'trash' },
          { id: 'trash-templates', label: 'Notification Templates Trash', href: '/templates/trash', icon: 'trash' },
          { id: 'trash-offer-plans', label: 'Offer Plans Trash', href: '/offer-plan/trash', icon: 'trash' },
        ],
      },
      {
        id: 'trash-admin',
        title: 'Admin Trash',
        items: [
          { id: 'trash-users', label: 'Users Trash', href: '/users/trash', icon: 'trash' },
          { id: 'trash-feedback-groups', label: 'Feedback Groups Trash', href: '/feedback-system/groups/trash', icon: 'trash' },
          { id: 'trash-feedback-types', label: 'Feedback Types Trash', href: '/feedback-system/types/trash', icon: 'trash' },
        ],
      },
    ],
  },
];
