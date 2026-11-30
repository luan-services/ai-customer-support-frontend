import type { OrderStatus } from "./interfaces";

export const demoUsers = [
	{ id: "7fb43c27-bb18-457a-a0a9-518383e96b28", name: "Marina Alves", avatar: "/avatars/marina.webp" },
	{ id: "dc10acb0-401c-4468-8ea0-af5522b630f9", name: "Rafael Costa", avatar: "/avatars/rafael.webp" },
];

export const orderThumbnails: Partial<Record<string, string>> = {
	"PED-1001": "/orders/camiseta.webp",
	"PED-1002": "/orders/jeans.webp",
	"PED-1003": "/orders/moletom.webp",
	"PED-1004": "/orders/jaqueta.webp",
	"PED-TESTE-FORA-PRAZO": "/orders/vestido.webp",
};

export const orderStatuses: Record<OrderStatus, string> = {
	PROCESSING: "Em preparação",
	IN_TRANSIT: "Em trânsito",
	DELIVERED: "Entregue",
};
