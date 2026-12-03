import type { User } from "@/src/constants/interfaces";
import { SpinnerIcon } from "../icons/SpinnerIcon";
import { Button } from "../ui/Button";
import UserCard from "../ui/UserCard";

interface SupportUserSelectionProps {
	users: User[];
	loading: boolean;
	error: string | null;
	onRetry: () => void;
	onSelect: (userId: string) => void;
}

export const SupportUserSelection = ({ users, loading, error, onRetry, onSelect }: SupportUserSelectionProps) => (
	<section className="flex min-h-0 w-full flex-1 flex-col gap-2 py-8 justify-center"
		aria-labelledby="support-users-title"
	>
		<h2 id="support-users-title" className="text-base font-semibold">
			Selecione um usuário
		</h2>
		{loading ? (
			<div role="status" className="flex items-center gap-2 text-sm text-muted-fg">
				<span aria-hidden="true"><SpinnerIcon size={16} /></span>
				Carregando usuários…
			</div>
		) : error ? (
			<div className="flex flex-col items-start gap-2">
				<p role="alert" className="text-sm text-danger-fg">{error}</p>
				<Button type="button" variant="outline-default" size="sm" onClick={onRetry}>
					Tentar novamente
				</Button>
			</div>
		) : users.length ? (
			<ul className="grid min-h-0 grid-cols-2 gap-2 overflow-y-auto">
				{users.map(({ id, name, avatar }) => (
					<li key={id} className="flex min-w-0">
						<UserCard name={name} avatar={avatar} onClick={() => onSelect(id)} />
					</li>
				))}
			</ul>
		) : (
			<p role="status" className="text-sm text-muted-fg">Nenhum usuário disponível.</p>
		)}
	</section>
);
