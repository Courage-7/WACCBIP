import GRCOverview from "./grc/GRCOverview";
import GeneticMutationMap from "./grc/GeneticMutationMap";
import GeneticMutationCharts from "./grc/GeneticMutationCharts";

const GRCReports = () => {
  return (
    <div className="space-y-6">
      <GRCOverview />
      <GeneticMutationMap />
      <GeneticMutationCharts />
    </div>
  );
};

export default GRCReports;
