'use client';

import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useRouter } from 'next/navigation';

interface GuideSection {
  id: string;
  title: string;
  icon: any;
  content: React.ReactNode;
}

export default function TemplateGuidePage() {
  const router = useRouter();
  const [selectedSection, setSelectedSection] = useState<string>('overview');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const sections: GuideSection[] = [
    {
      id: 'overview',
      title: 'Overview',
      icon: Icons.info,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-primary font-heading mb-4">
              Template Creation Guide
            </h2>
            <p className="text-secondary font-body mb-4">
              This guide will help you create effective notification templates for your app users. 
              Templates allow you to send dynamic, personalized notifications using Firebase Cloud Messaging (FCM).
            </p>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <Icons.info size={24} className="text-accent flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-primary mb-2">What are Notification Templates?</h3>
                <p className="text-sm text-secondary">
                  Templates are pre-defined notification structures with dynamic variables. 
                  They help maintain consistency and allow you to send personalized notifications 
                  without writing the same content repeatedly.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-primary/10 rounded-lg p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                <Icons.sparkles size={24} className="text-blue-600" />
              </div>
              <h3 className="font-semibold text-primary mb-2">Dynamic Content</h3>
              <p className="text-sm text-secondary">
                Use variables to insert dynamic content like prompt titles, category names, etc.
              </p>
            </div>

            <div className="bg-white border border-primary/10 rounded-lg p-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                <Icons.users size={24} className="text-green-600" />
              </div>
              <h3 className="font-semibold text-primary mb-2">Targeted Delivery</h3>
              <p className="text-sm text-secondary">
                Send to all users or select specific users based on your needs.
              </p>
            </div>

            <div className="bg-white border border-primary/10 rounded-lg p-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                <Icons.trending size={24} className="text-purple-600" />
              </div>
              <h3 className="font-semibold text-primary mb-2">Track Performance</h3>
              <p className="text-sm text-secondary">
                Monitor delivery success rates and engagement in notification history.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'variables',
      title: 'Template Variables',
      icon: Icons.code,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-primary font-heading mb-4">
              Using Template Variables
            </h2>
            <p className="text-secondary font-body mb-4">
              Variables allow you to insert dynamic content into your notifications. 
              Use double curly braces to define variables in your template.
            </p>
          </div>

          <div className="bg-white border border-primary/10 rounded-lg overflow-hidden">
            <div className="bg-background border-b border-primary/10 p-4">
              <h3 className="font-semibold text-primary">Variable Syntax</h3>
            </div>
            <div className="p-6">
              <div className="bg-gray-900 rounded-lg p-4 mb-4">
                <code className="text-green-400 font-mono text-sm">
                  {`{{variableName}}`}
                </code>
              </div>
              <p className="text-sm text-secondary mb-4">
                Variables are replaced with actual values when the notification is sent.
              </p>
            </div>
          </div>

          <div className="bg-white border border-primary/10 rounded-lg overflow-hidden">
            <div className="bg-background border-b border-primary/10 p-4 flex items-center justify-between">
              <h3 className="font-semibold text-primary">Example: New Prompt Template</h3>
              <button
                onClick={() => copyToClipboard('New Prompt: {{promptTitle}}', 'example1')}
                className="flex items-center gap-2 px-3 py-1.5 bg-accent text-primary rounded-lg text-sm font-semibold hover:bg-accent/90 transition-all"
              >
                {copiedCode === 'example1' ? (
                  <>
                    <Icons.check size={16} />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Icons.copy size={16} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-secondary mb-2 uppercase">Title Template</label>
                <div className="bg-background p-3 rounded-lg border border-primary/10">
                  <code className="text-sm font-mono text-primary">
                    New Prompt: {`{{promptTitle}}`}
                  </code>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-secondary mb-2 uppercase">Body Template</label>
                <div className="bg-background p-3 rounded-lg border border-primary/10">
                  <code className="text-sm font-mono text-primary">
                    Check out our new prompt in {`{{categoryName}}`} category!
                  </code>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <Icons.arrowRight size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-blue-900 mb-1">Result</p>
                    <p className="text-sm text-blue-800">
                      <strong>Title:</strong> New Prompt: Sunset Mountain<br />
                      <strong>Body:</strong> Check out our new prompt in Nature category!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-primary/10 rounded-lg overflow-hidden">
            <div className="bg-background border-b border-primary/10 p-4">
              <h3 className="font-semibold text-primary">Common Variables by Template Type</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background border-b border-primary/10">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-primary uppercase">Template Type</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-primary uppercase">Available Variables</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-primary uppercase">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/10">
                  <tr className="hover:bg-background/50">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-accent">
                        new_prompt
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <code className="text-xs font-mono bg-accent/10 px-2 py-1 rounded text-primary block w-fit">
                          {`{{promptId}}`}
                        </code>
                        <code className="text-xs font-mono bg-accent/10 px-2 py-1 rounded text-primary block w-fit">
                          {`{{promptTitle}}`}
                        </code>
                        <code className="text-xs font-mono bg-accent/10 px-2 py-1 rounded text-primary block w-fit">
                          {`{{categoryName}}`}
                        </code>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-secondary">
                      Notify users about new prompts added to the app
                    </td>
                  </tr>
                  <tr className="hover:bg-background/50">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-accent">
                        new_category
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <code className="text-xs font-mono bg-accent/10 px-2 py-1 rounded text-primary block w-fit">
                          {`{{categoryId}}`}
                        </code>
                        <code className="text-xs font-mono bg-accent/10 px-2 py-1 rounded text-primary block w-fit">
                          {`{{categoryName}}`}
                        </code>
                        <code className="text-xs font-mono bg-accent/10 px-2 py-1 rounded text-primary block w-fit">
                          {`{{categoryIcon}}`}
                        </code>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-secondary">
                      Notify users about new categories added to the app
                    </td>
                  </tr>
                  <tr className="hover:bg-background/50">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-accent">
                        general
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <code className="text-xs font-mono bg-accent/10 px-2 py-1 rounded text-primary block w-fit">
                          {`{{customField}}`}
                        </code>
                        <p className="text-xs text-secondary mt-2">Define your own variables</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-secondary">
                      General purpose notifications with custom variables
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'best-practices',
      title: 'Best Practices',
      icon: Icons.check,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-primary font-heading mb-4">
              Best Practices for Notifications
            </h2>
            <p className="text-secondary font-body mb-4">
              Follow these guidelines to create effective and engaging notifications.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-primary/10 rounded-lg p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icons.check size={20} className="text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-primary mb-2">Do's</h3>
                </div>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <Icons.check size={16} className="text-green-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Keep titles short and clear (under 50 characters)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.check size={16} className="text-green-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Use action-oriented language</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.check size={16} className="text-green-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Test templates before sending to all users</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.check size={16} className="text-green-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Personalize with user-specific data</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.check size={16} className="text-green-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Include relevant emojis for better engagement</span>
                </li>
              </ul>
            </div>

            <div className="bg-white border border-primary/10 rounded-lg p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icons.alert size={20} className="text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-primary mb-2">Don'ts</h3>
                </div>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <Icons.x size={16} className="text-red-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Don't send too many notifications (avoid spam)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.x size={16} className="text-red-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Don't use ALL CAPS in titles</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.x size={16} className="text-red-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Don't forget to fill required variables</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.x size={16} className="text-red-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Don't send notifications at odd hours</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icons.x size={16} className="text-red-600 flex-shrink-0 mt-1" />
                  <span className="text-sm text-secondary">Don't use technical jargon users won't understand</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-white border border-primary/10 rounded-lg overflow-hidden">
            <div className="bg-background border-b border-primary/10 p-4">
              <h3 className="font-semibold text-primary">Title Length Guidelines</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-primary">Excellent (20-40 chars)</span>
                      <span className="text-xs text-green-600 font-semibold">✓ Recommended</span>
                    </div>
                    <div className="h-2 bg-green-100 rounded-full overflow-hidden">
                      <div className="h-full bg-green-600 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-primary">Good (40-50 chars)</span>
                      <span className="text-xs text-yellow-600 font-semibold">⚠ Acceptable</span>
                    </div>
                    <div className="h-2 bg-yellow-100 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-600 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-primary">Too Long (50+ chars)</span>
                      <span className="text-xs text-red-600 font-semibold">✗ Avoid</span>
                    </div>
                    <div className="h-2 bg-red-100 rounded-full overflow-hidden">
                      <div className="h-full bg-red-600 rounded-full" style={{ width: '50%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'examples',
      title: 'Template Examples',
      icon: Icons.file,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-primary font-heading mb-4">
              Template Examples
            </h2>
            <p className="text-secondary font-body mb-4">
              Here are some real-world examples of effective notification templates.
            </p>
          </div>

          {[
            {
              name: 'New Prompt Alert',
              type: 'new_prompt',
              title: '✨ New Prompt: {{promptTitle}}',
              body: 'Discover our latest prompt in {{categoryName}}! Tap to try it now.',
              variables: ['promptId', 'promptTitle', 'categoryName'],
              color: 'blue',
            },
            {
              name: 'Category Launch',
              type: 'new_category',
              title: '🎉 New Category: {{categoryName}}',
              body: 'Explore exciting new prompts in our {{categoryName}} category!',
              variables: ['categoryId', 'categoryName', 'categoryIcon'],
              color: 'purple',
            },
            {
              name: 'Weekly Highlights',
              type: 'general',
              title: '🔥 This Week\'s Top Prompts',
              body: 'Check out the most popular prompts from this week!',
              variables: [],
              color: 'orange',
            },
          ].map((example, index) => (
            <div key={index} className="bg-white border border-primary/10 rounded-lg overflow-hidden">
              <div className={`bg-${example.color}-50 border-b border-${example.color}-200 p-4`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-primary">{example.name}</h3>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent/20 text-accent mt-1">
                      {example.type}
                    </span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(`${example.title}\n${example.body}`, `example-${index}`)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-accent text-primary rounded-lg text-sm font-semibold hover:bg-accent/90 transition-all"
                  >
                    {copiedCode === `example-${index}` ? (
                      <>
                        <Icons.check size={16} />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Icons.copy size={16} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-secondary mb-2 uppercase">Title</label>
                  <div className="bg-background p-3 rounded-lg border border-primary/10">
                    <code className="text-sm font-mono text-primary">{example.title}</code>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-secondary mb-2 uppercase">Body</label>
                  <div className="bg-background p-3 rounded-lg border border-primary/10">
                    <code className="text-sm font-mono text-primary">{example.body}</code>
                  </div>
                </div>
                {example.variables.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-2 uppercase">Variables Used</label>
                    <div className="flex flex-wrap gap-2">
                      {example.variables.map((variable) => (
                        <span
                          key={variable}
                          className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary/20 text-primary font-mono"
                        >
                          {`{{${variable}}}`}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const currentSection = sections.find((s) => s.id === selectedSection);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs 
          items={[
            { label: 'Notification Templates', href: '/templates' },
            { label: 'Template Guide' }
          ]} 
        />

        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => router.push('/templates')}
              className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
            >
              <Icons.arrowLeft size={20} />
              <span className="font-body text-sm">Back to Templates</span>
            </button>
            <h1 className="text-4xl font-bold text-primary font-heading">
              Template Creation Guide
            </h1>
            <p className="text-secondary mt-2 font-body">
              Learn how to create effective notification templates
            </p>
          </div>
          <button
            onClick={() => router.push('/templates/add')}
            className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
          >
            <Icons.plus size={20} />
            <span>Create Template</span>
          </button>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sections Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-primary/10 p-4 sticky top-24 self-start">
              <h2 className="text-lg font-bold text-primary font-heading mb-4">
                Guide Sections
              </h2>
              <nav className="space-y-1">
                {sections.map((section) => {
                  const IconComponent = section.icon;
                  const isActive = selectedSection === section.id;
                  
                  return (
                    <button
                      key={section.id}
                      onClick={() => setSelectedSection(section.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                        isActive
                          ? 'bg-accent text-primary font-semibold'
                          : 'text-secondary hover:bg-background font-medium'
                      }`}
                    >
                      <IconComponent size={18} />
                      <span className="text-sm font-body">{section.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Section Content */}
          <div className="lg:col-span-3">
            {currentSection && currentSection.content}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
