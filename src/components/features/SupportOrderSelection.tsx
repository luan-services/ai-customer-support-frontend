import type { Order } from "@/src/constants/interfaces";
import { SpinnerIcon } from "../icons/SpinnerIcon";
import { Button } from "../ui/Button";
import OrderCard from "../ui/OrderCard";

interface SupportOrderSelectionProps {
	userName: string;
	orders: Order[];
	loading: boolean;
	error: string | null;
	onSelect: (orderId: string) => void;
	onRetry: () => void;
	onBack: () => void;
}

export const SupportOrderSelection = ({
	userName, orders, loading, error, onSelect, onRetry, onBack,
}: SupportOrderSelectionProps) => (
	<section className="flex flex-1 w-full flex-col gap-4" aria-labelledby="support-orders-title">
		<header>
			{loading || error ? (
				<div></div>
			) :
			(
				<h2 id="support-orders-title" className="text-base font-semibold pt-4">
					Olá, {userName}. Selecione um pedido:
				</h2>
			)}
		</header>
		<div className="flex flex-1 items-center">
			{loading ? (
				<div role="status" className="flex w-full justify-center items-center gap-2 text-sm text-muted-fg">
					<span aria-hidden="true"><SpinnerIcon size={16} /></span>
					Carregando pedidos…
				</div>
			) : error ? (
				<div className="flex flex-col gap-4 items-center w-full">
					<p role="alert" className="text-sm text-danger-fg text-center">
						{error}
					</p>
					<Button type="button" variant="outline-default" size="sm" onClick={onRetry}>
						Tentar novamente
					</Button>
				</div>
			) : orders.length ? (
				<div className="flex flex-col gap-2 h-full overflow-y-clip w-full">
					{orders.map(({ id, number, status, image }) => (
						<div key={id}>
							<OrderCard number={number} status={status} image={image} onClick={() => onSelect(id)} />
						</div>
					))}
				</div>
			) : <p role="status" className="text-sm text-muted-fg">Este usuário não tem pedidos.</p>}
		</div>
		<Button type="button" variant="ghost-default" size="sm" className="self-center" onClick={onBack}>
			Voltar para usuários
		</Button>
	</section>
);
