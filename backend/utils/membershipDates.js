export const calculateMembershipDates = (
  startDate,
  duration
) => {
  if (
    typeof startDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(startDate)
  ) {
    throw new Error("Invalid start date");
  }

  if (![1, 3, 6, 12].includes(duration)) {
    throw new Error("Invalid membership duration");
  }

  const date = new Date(`${startDate}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== startDate
  ) {
    throw new Error("Invalid start date");
  }

  const originalDay = date.getUTCDate();

  date.setUTCDate(1);

  date.setUTCMonth(
    date.getUTCMonth() + duration
  );

  const lastDayOfMonth = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  date.setUTCDate(
    Math.min(originalDay, lastDayOfMonth)
  );

  const nextPeriodDate = date
    .toISOString()
    .slice(0, 10);

  const start = new Date(
    `${startDate}T00:00:00+05:30`
  );

  const nextPeriod = new Date(
    `${nextPeriodDate}T00:00:00+05:30`
  );

  const end = new Date(
    nextPeriod.getTime() - 1
  );

  return {
    startDate: start,
    endDate: end,
  };
};