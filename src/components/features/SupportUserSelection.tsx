import { demoUsers } from "@/src/constants/constants";
import UserCard from "../ui/UserCard";

interface SupportUserSelectionProps {
	onSelect: (userId: string) => void;
}

export const SupportUserSelection = ({ onSelect }: SupportUserSelectionProps) => (
	<section className="flex w-full flex-col gap-2 h-full py-8 justify-center pb-24"
		aria-labelledby="support-users-title"
	>
		<h2 id="support-users-title" className="text-base font-semibold">
			Selecione um usuário
		</h2>
		<ul className="flex gap-2">
			{demoUsers.map(({ id, name, avatar }) => (
				<li key={id} className="flex w-full">
					<UserCard name={name} avatar={avatar} onClick={() => onSelect(id)} />
				</li>
			))}
		</ul>
	</section>
);
