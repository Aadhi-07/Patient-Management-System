// Postgres returns DECIMAL as string; convert to number
export const decimalTransformer = {
  to: (value?: number) => value,
  from: (value?: string | null) => (value == null ? value : parseFloat(value)),
};