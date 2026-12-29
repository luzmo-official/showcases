import {
  getAccessibleAccountIds,
  getAccountById,
  type PublicAccount,
} from "@/lib/crm/mock-accounts";

export type WeeklyPoint = {
  week: string;
  value: number;
};

export type DemoAnalyticsResult = {
  account_id: string;
  account_name: string;
  metric: string;
  period: string;
  change_percent: number;
  summary: string;
  recommended_follow_up: string;
  series: WeeklyPoint[];
  visualization: Record<string, never>;
  source: "demo";
};

// Weekly adoption_score values from data/account_usage_weekly.csv.
const SERIES: Record<string, number[]> = {
  acc_northstar: [82, 80, 77, 74, 70, 68, 64, 61],
  acc_harbor: [78, 76, 74, 75, 71, 69, 67, 66],
  acc_pioneer: [60, 63, 65, 68, 71, 74, 76, 78],
  acc_summit: [78, 79, 78, 80, 79, 80, 80, 79],
};

const SUMMARIES: Record<
  string,
  { summary: string; recommended_follow_up: string }
> = {
  acc_northstar: {
    summary:
      "The adoption score fell every week, from 82 to 61, as weekly active users dropped from 184 to 137.",
    recommended_follow_up:
      "Review the drop in active users with the customer before the renewal discussion.",
  },
  acc_harbor: {
    summary:
      "The adoption score fell from 78 to 66 over eight weeks, with the steepest drop after week four.",
    recommended_follow_up:
      "Ask what changed for the team around week five before the renewal discussion.",
  },
  acc_pioneer: {
    summary:
      "The adoption score rose every week, from 60 to 78, as weekly active users grew from 180 to 230.",
    recommended_follow_up:
      "Use the growth in active users to support the renewal conversation.",
  },
  acc_summit: {
    summary:
      "Usage was roughly flat, with small week-to-week variation and no sustained decline.",
    recommended_follow_up:
      "No usage-based risk flagged ahead of the later renewal date.",
  },
};

function weeks(): string[] {
  return [
    "W1",
    "W2",
    "W3",
    "W4",
    "W5",
    "W6",
    "W7",
    "W8",
  ];
}

function toResult(account: PublicAccount): DemoAnalyticsResult | null {
  const values = SERIES[account.account_id];
  if (!values) return null;
  const first = values[0];
  const last = values[values.length - 1];
  const change_percent = Number((((last - first) / first) * 100).toFixed(1));
  const copy = SUMMARIES[account.account_id];
  return {
    account_id: account.account_id,
    account_name: account.account_name,
    metric: "Product adoption",
    period: "8 weeks",
    change_percent,
    summary: copy.summary,
    recommended_follow_up: copy.recommended_follow_up,
    series: weeks().map((week, index) => ({ week, value: values[index] })),
    visualization: {},
    source: "demo",
  };
}

export function getUsageAnalytics(accountIds: string[], userId: string) {
  const allowed = new Set(getAccessibleAccountIds(userId));
  const authorized = accountIds.filter((id) => allowed.has(id));
  if (authorized.length === 0) {
    return {
      found: false as const,
      error: "No analytics data matches the authorized account identifiers.",
      results: [] as DemoAnalyticsResult[],
    };
  }

  const results = authorized
    .map((id) => {
      const account = getAccountById(id, userId);
      return account ? toResult(account) : null;
    })
    .filter((item): item is DemoAnalyticsResult => item !== null);

  if (results.length === 0) {
    return {
      found: false as const,
      error: "No analytics data matches the authorized account identifiers.",
      results: [],
    };
  }

  return { found: true as const, results };
}

export function decliningAccounts(results: DemoAnalyticsResult[]) {
  return results.filter((item) => item.change_percent < 0);
}
