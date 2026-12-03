import type { OrderStatus } from "./interfaces";

export const orderStatuses: Record<OrderStatus, string> = {
	PROCESSING: "Em preparação",
	IN_TRANSIT: "Em trânsito",
	DELIVERED: "Entregue",
};
