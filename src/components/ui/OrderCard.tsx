import Image from "next/image";
import { orderStatuses, orderThumbnails } from "@/src/constants/constants";
import type { Order } from "@/src/constants/interfaces";
import { Button } from "./Button";

interface OrderCardProps extends Pick<Order, "number" | "status"> {
	onClick: () => void;
}

const OrderCard = ({ number, status, onClick }: OrderCardProps) => (
	<Button type="button" variant="outline-default" onClick={onClick}
		className="h-auto! w-full justify-start! gap-3 p-2! text-left bg-neutral">
		<Image src={orderThumbnails[number] ?? "/orders/camisa.webp"} alt="" width={64} height={64}
			className="size-16 shrink-0 rounded-sm object-cover" />
		<span className="min-w-0">
			<span className="block wrap-anywhere font-semibold">{number}</span>
			<span className="block text-xs font-normal text-muted-fg">{orderStatuses[status]}</span>
		</span>
	</Button>
);

export default OrderCard;
