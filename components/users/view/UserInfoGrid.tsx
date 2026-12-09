import { Icons } from '@/config/icons';
import { User } from '@/lib/types/user.types';
import { Timestamp } from 'firebase/firestore';
import { getImageUrl } from '@/lib/utils/image.utils';

interface UserInfoGridProps {
  user: User;
  creatorUser: User | null;
  formatTimestamp: (timestamp: Timestamp) => string;
}

export default function UserInfoGrid({ user, creatorUser, formatTimestamp }: UserInfoGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* User ID */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.users size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">User ID</p>
            <p className="text-base font-semibold text-primary font-body break-all">
              {user.id}
            </p>
          </div>
        </div>
      </div>

      {/* Email */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.feedback size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Email Address</p>
            <p className="text-base font-semibold text-primary font-body break-all">
              {user.email}
            </p>
          </div>
        </div>
      </div>

      {/* Role */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${user.role === 'admin' ? 'bg-secondary/20' : 'bg-accent/20'
            }`}>
            <Icons.users size={20} className={user.role === 'admin' ? 'text-secondary' : 'text-accent'} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">User Role</p>
            <p className="text-base font-semibold text-primary font-body capitalize">
              {user.role || 'user'}
            </p>
          </div>
        </div>
      </div>

      {/* Provider */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.globe size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Authentication Provider</p>
            <p className="text-base font-semibold text-primary font-body capitalize">
              {user.provider}
            </p>
          </div>
        </div>
      </div>

      {/* Language */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.globe size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Preferred Language</p>
            <p className="text-base font-semibold text-primary font-body uppercase">
              {user.language}
            </p>
          </div>
        </div>
      </div>

      {/* Country */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.globe size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Country</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.country || '-'}
            </p>
          </div>
        </div>
      </div>

      {/* Created At */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.clock size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Account Created</p>
            <p className="text-base font-semibold text-primary font-body">
              {formatTimestamp(user.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Last Login */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.check size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Last Login</p>
            <p className="text-base font-semibold text-primary font-body">
              {formatTimestamp(user.lastLogin)}
            </p>
          </div>
        </div>
      </div>

      {/* Created By */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.users size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Created By</p>
            {creatorUser ? (
              <div className="flex items-center gap-2">
                {getImageUrl(creatorUser.image) ? (
                  <img
                    src={getImageUrl(creatorUser.image)}
                    alt={creatorUser.name}
                    className="w-6 h-6 rounded-full object-cover border border-accent/20"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center">
                    <Icons.users size={12} className="text-accent" />
                  </div>
                )}
                <p className="text-base font-semibold text-primary font-body truncate">
                  {creatorUser.name}
                </p>
              </div>
            ) : (
              <p className="text-base font-semibold text-primary font-body">
                By Login
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Generation Stats Section Header */}
      <div className="md:col-span-2 mt-4">
        <h3 className="text-lg font-bold text-primary font-heading">Generation Statistics</h3>
      </div>

      {/* Generated Count (Lifetime) */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.images size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Total Generated (Lifetime)</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.generatedCount || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Current Period Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.clock size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Current Period Count</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.currentPeriodCount || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Last Reset Date */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.clock size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Last Reset Date</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.lastResetDate ? formatTimestamp(user.lastResetDate) : '-'}
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Generation Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.clock size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Weekly Generation Count</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.weeklyGenerationCount || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Last Weekly Reset Date */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.clock size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Last Weekly Reset Date</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.lastWeeklyResetDate ? formatTimestamp(user.lastWeeklyResetDate) : '-'}
            </p>
          </div>
        </div>
      </div>

      {/* Subscription & Top-up Section Header */}
      <div className="md:col-span-2 mt-4">
        <h3 className="text-lg font-bold text-primary font-heading">Subscription & Top-up</h3>
      </div>

      {/* Top-up Remaining Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.images size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Top-up Remaining Credits</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.topupRemainingCount || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Top-up Linked Subscription ID */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.subscriptionPlan size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Top-up Linked Subscription ID</p>
            <p className="text-base font-semibold text-primary font-body break-all">
              {user.topupLinkedSubscriptionId || 'None'}
            </p>
          </div>
        </div>
      </div>

      {/* Bonus & Rewards Section Header */}
      <div className="md:col-span-2 mt-4">
        <h3 className="text-lg font-bold text-primary font-heading">Bonus & Rewards</h3>
      </div>

      {/* Bonus Images */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.image size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Bonus Images</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.bonusImage || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Bonus Image Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.images size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Generated Bonus Image Count</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.bonusImageCount || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Received Review Bonus */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.star size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Received Review Bonus</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.hasReceivedReviewBonus ? 'Yes' : 'No'}
            </p>
          </div>
        </div>
      </div>

      {/* Liked Prompts Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.heart size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Liked Prompts Count</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.likedPromptIds?.length || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Account Status */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
            <Icons.trash size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Account Status</p>
            <p className="text-base font-semibold text-primary font-body">
              {user.isDeleted ? 'Deleted' : 'Active'}
            </p>
          </div>
        </div>
      </div>
    </div >
  );
}
