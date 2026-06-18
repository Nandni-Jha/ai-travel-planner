'use client';

interface BudgetBreakdown {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  shopping?: number;
  transport?: number;
  other?: number;
}

interface BudgetEstimateProps {
  breakdown: BudgetBreakdown;
  total: number;
}

export default function BudgetEstimate({ breakdown, total }: BudgetEstimateProps) {
  const items = [
    { label: 'Flights', amount: breakdown.flights },
    { label: 'Accommodation', amount: breakdown.accommodation },
    { label: 'Food & Dining', amount: breakdown.food },
    { label: 'Activities', amount: breakdown.activities },
    { label: 'Shopping', amount: breakdown.shopping || 0 },
    { label: 'Transport', amount: breakdown.transport || 0 },
    { label: 'Other', amount: breakdown.other || 0 },
  ].filter((item) => item.amount > 0);

  const maxAmount = Math.max(...items.map((item) => item.amount));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-2xl font-bold mb-4">Budget Estimate</h3>

      <div className="space-y-3 mb-6">
        {items.map((item) => {
          const percentage = (item.amount / maxAmount) * 100;
          return (
            <div key={item.label}>
              <div className="flex justify-between mb-1">
                <span className="font-medium">{item.label}</span>
                <span className="text-green-600 font-semibold">${item.amount}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t pt-4 bg-blue-50 p-4 rounded-lg">
        <div className="text-center">
          <span className="text-gray-600">Total Estimated Budget</span>
          <div className="text-4xl font-bold text-green-600">${total}</div>
        </div>
      </div>
    </div>
  );
}
