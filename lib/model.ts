export type Kind = "career" | "move" | "housing";
type Unit = "usd" | "pct" | "months" | "years";
type Field = {key: string; label: string; initial: number; max: number; unit: Unit};
const field = (key: string, label: string, initial: number, max: number, unit: Unit = "usd"): Field =>
  ({key, label, initial, max, unit});

export const models = {
  career: {
    label: "Career change", mark: "↗", baseline: "Stay in current role", alternative: "Change careers",
    intro: "Compare earnings and the cost of starting over.",
    fields: [
      field("current", "Current annual salary", 85000, 10000000),
      field("target", "New annual salary", 108000, 10000000),
      field("gap", "Months without pay", 4, 60, "months"),
      field("training", "Training and transition costs", 6000, 1000000),
      field("tax", "Effective tax & deductions", 24, 80, "pct"),
      field("growth", "Annual salary growth (both roles)", 3, 30, "pct"),
    ],
  },
  move: {
    label: "Relocation", mark: "⌖", baseline: "Stay where you are", alternative: "Relocate",
    intro: "Weigh the upfront cost of moving against changes in pay and spending.",
    fields: [
      field("current", "Current monthly take-home pay", 5400, 250000),
      field("target", "New monthly take-home pay", 5900, 250000),
      field("spend", "Current monthly expenses", 4000, 250000),
      field("newSpend", "New monthly expenses", 4150, 250000),
      field("upfront", "Moving and setup costs", 4800, 1000000),
      field("inflation", "Annual expense growth", 2.5, 30, "pct"),
    ],
  },
  housing: {
    label: "Rent vs. buy", mark: "⌂", baseline: "Keep renting", alternative: "Buy a home",
    intro: "Compare estimated wealth after selling the home at each point in time.",
    fields: [
      field("rent", "Current monthly rent", 2350, 100000),
      field("price", "Home purchase price", 420000, 20000000),
      field("down", "Down payment", 20, 100, "pct"),
      field("rate", "Mortgage interest rate", 6.5, 30, "pct"),
      field("term", "Mortgage term", 30, 40, "years"),
      field("ownership", "Monthly tax, insurance, upkeep, HOA & PMI", 800, 100000),
      field("close", "Buyer closing costs", 3, 25, "pct"),
      field("sell", "Home selling costs", 6, 25, "pct"),
      field("appreciation", "Annual home appreciation", 3, 30, "pct"),
      field("rentGrowth", "Annual rent growth", 3, 30, "pct"),
      field("return", "Annual investment return", 5, 30, "pct"),
    ],
  },
} satisfies Record<Kind, {label: string; mark: string; baseline: string; alternative: string; intro: string; fields: Field[]}>;

export type Inputs = Record<string, number>;
export type Point = {month: number; baseline: number; alternative: number};
export const kinds = Object.keys(models) as Kind[];

export function defaults(kind: Kind): Inputs {
  return Object.fromEntries(models[kind].fields.map(f => [f.key, f.initial]));
}

export function validate(kind: Kind, inputs: unknown, years: unknown): string | null {
  if (typeof years !== "number" || !Number.isInteger(years) || years < 1 || years > 30)
    return "Choose a whole number from 1 to 30 years.";
  if (!inputs || typeof inputs !== "object" || Array.isArray(inputs)) return "Provide scenario inputs.";
  for (const f of models[kind].fields) {
    const value = (inputs as Inputs)[f.key];
    const min = f.key === "term" || f.key === "price" ? 1 : f.key === "appreciation" || f.key === "return" ? -30 : 0;
    if (!Number.isFinite(value) || value < min || value > f.max ||
        ((f.unit === "years" || f.unit === "months") && !Number.isInteger(value))) {
      return f.label + " must be between " + min + " and " + f.max +
        (f.unit === "years" || f.unit === "months" ? " in whole numbers." : ".");
    }
  }
  return null;
}

export function simulate(kind: Kind, x: Inputs, years: number) {
  const error = validate(kind, x, years);
  if (error) throw new RangeError(error);
  const points: Point[] = [];
  let baseline = 0;
  let alternative = 0;
  if (kind === "career") alternative = -x.training;
  if (kind === "move") alternative = -x.upfront;
  const downPayment = kind === "housing" ? x.price * x.down / 100 : 0;
  const saleRate = kind === "housing" ? 1 - x.sell / 100 : 1;
  const monthlyRate = kind === "housing" ? x.rate / 1200 : 0;
  const investmentRate = kind === "housing" ? (1 + x.return / 100) ** (1 / 12) : 1;
  let balance = kind === "housing" ? x.price - downPayment : 0;
  const payment = kind === "housing" ? (monthlyRate === 0 ? balance / (x.term * 12) :
    balance * monthlyRate / (1 - (1 + monthlyRate) ** (-x.term * 12))) : 0;
  if (kind === "housing") baseline = downPayment + x.price * x.close / 100;
  for (let month = 0; month <= years * 12; month++) {
    if (month > 0) {
      if (kind === "career") {
        const factor = (1 - x.tax / 100) / 12;
        baseline += x.current * factor * (1 + x.growth / 100) ** Math.floor((month - 1) / 12);
        if (month > x.gap) alternative += x.target * factor * (1 + x.growth / 100) ** Math.floor((month - x.gap - 1) / 12);
      }
      if (kind === "move") {
        const expenseFactor = (1 + x.inflation / 100) ** Math.floor((month - 1) / 12);
        baseline += x.current - x.spend * expenseFactor;
        alternative += x.target - x.newSpend * expenseFactor;
      }
      if (kind === "housing") {
        const withInterest = balance * (1 + monthlyRate);
        const paid = month >= x.term * 12 ? withInterest : Math.min(withInterest, payment);
        balance = withInterest - paid;
        const rent = x.rent * (1 + x.rentGrowth / 100) ** Math.floor((month - 1) / 12);
        const gap = paid + x.ownership - rent;
        baseline = baseline * investmentRate + Math.max(0, gap);
        alternative = alternative * investmentRate + Math.max(0, -gap);
      }
    }
    const equity = kind === "housing" ? x.price * (1 + x.appreciation / 100) ** (month / 12) * saleRate - balance : 0;
    points.push({month, baseline, alternative: alternative + equity});
  }
  const last = points[points.length - 1];
  const crosses = points.findIndex((p, i) => i > 0 && p.alternative >= p.baseline - 0.005 &&
    points[i - 1].alternative < points[i - 1].baseline - 0.005);
  return {points, difference: last.alternative - last.baseline, crossover: crosses < 0 ? null : crosses};
}
