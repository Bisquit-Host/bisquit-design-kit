import { formatMoney } from "../components/feedback";

export const rubles = (value: number) => formatMoney(value, "RUB");
