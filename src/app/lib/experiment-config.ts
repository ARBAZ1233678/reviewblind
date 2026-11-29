import "server-only";

export function experimentEnvironment() {
  // Automatically select Development on localhost.
  if (process.env.NODE_ENV === "development") {
    return "development" as const;
  }

  const value = process.env.REVIEWBLIND_ENVIRONMENT;

  if (value === "development" || value === "production") {
    return value;
  }

  return null;
}

export function isExperimentOpen() {
  // Automatically open the experiment in local development.
  if (process.env.NODE_ENV === "development") {
    return true;
  }

  // Retain explicit activation for deployed applications.
  return (
    experimentEnvironment() !== null &&
    process.env.REVIEWBLIND_EXPERIMENT_ENABLED === "true"
  );
}