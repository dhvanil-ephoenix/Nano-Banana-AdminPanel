import UserLoginActivityChart from './UserLoginActivityChart';
import CategorySearchChart from './CategorySearchChart';
import PromptsAnalyticsChart from './PromptsAnalyticsChart';
import GenerationStatsChart from './GenerationStatsChart';

interface DashboardChartsProps {
  onLoadUserLoginData: () => Promise<any>;
  onLoadCategorySearchData: () => Promise<any[]>;
  onLoadPromptsAnalyticsData: () => Promise<any>;
  onLoadGenerationData: () => Promise<any>;
}

export default function DashboardCharts({
  onLoadUserLoginData,
  onLoadCategorySearchData,
  onLoadPromptsAnalyticsData,
  onLoadGenerationData,
}: DashboardChartsProps) {
  return (
    <div className="space-y-6">
      {/* User Login Activity Chart */}
      <UserLoginActivityChart onLoadData={onLoadUserLoginData} />

      {/* Image Generation Analytics Chart */}
      <GenerationStatsChart onLoadData={onLoadGenerationData} />

      {/* Category Search and Prompts Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Search Chart */}
        <CategorySearchChart onLoadData={onLoadCategorySearchData} />

        {/* Prompts Analytics Chart */}
        <PromptsAnalyticsChart onLoadData={onLoadPromptsAnalyticsData} />
      </div>
    </div>
  );
}
