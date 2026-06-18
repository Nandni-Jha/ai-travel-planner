export const validateEmail = (email: string): boolean => {
  // Simple regex - production apps use more robust validation
  // but this catches most typos and invalid formats
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
};

export const validatePassword = (password: string): boolean => {
  // Minimum 6 chars is weak but works for MVP
  // TODO: Consider adding uppercase, number, special char requirements
  // in future if security requirements increase
  return Boolean(password && password.length >= 6 && password.length <= 128);
};

export const calculateDays = (startDate: Date, endDate: Date): number => {
  const diff = endDate.getTime() - startDate.getTime();
  const daysCalculated = Math.ceil(diff / (1000 * 3600 * 24));
  
  // Return at least 1 day (someone might book start+end same day)
  // but cap at 365 to prevent accidental year-long trips
  if (daysCalculated < 1) return 1;
  if (daysCalculated > 365) return 365;
  
  return daysCalculated;
};

export const calculateBudgetMultiplier = (budgetType: string): number => {
  // Multipliers based on empirical testing with generated travel budgets
  // Low tier is baseline, medium adds 50%, high doubles budget
  const multipliers: { [key: string]: number } = {
    'Low': 1.0,
    'Medium': 1.5,
    'High': 2.5,
  };
  
  // Fallback to medium if invalid type
  return multipliers[budgetType] ?? 1.5;
};
