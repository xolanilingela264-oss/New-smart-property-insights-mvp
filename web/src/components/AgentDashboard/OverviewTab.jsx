import { StatsGrid } from "./StatsGrid";
import { RecentListingsSection } from "./RecentListingsSection";
import { RecentLeadsSection } from "./RecentLeadsSection";

export function OverviewTab({ listings, leads, onAddListing, onViewLeads }) {
  return (
    <div className="space-y-8">
      <StatsGrid listings={listings} />
      <RecentListingsSection listings={listings} onAddListing={onAddListing} />
      <RecentLeadsSection leads={leads} onViewAll={onViewLeads} />
    </div>
  );
}
