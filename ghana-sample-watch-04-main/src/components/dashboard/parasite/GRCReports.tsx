import GRCOverview from "./grc/GRCOverview";
import GRCCharts from "./grc/GRCCharts";
import GeneticMutationMap from "./grc/GeneticMutationMap";
import GeneticMutationCharts from "./grc/GeneticMutationCharts";
import SampleDataTable from "./grc/SampleDataTable";
import ResistanceMarkerCharts from "./grc/ResistanceMarkerCharts";
import LocationDistribution from "./grc/LocationDistribution";

const GRCReports = () => {
  return (
    <div className="space-y-6">
      <GRCOverview />
      <SampleDataTable />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ResistanceMarkerCharts />
        <LocationDistribution />
      </div>
      <GRCCharts />
      <GeneticMutationMap />
      <GeneticMutationCharts />
    </div>
  );
};

export default GRCReports;
