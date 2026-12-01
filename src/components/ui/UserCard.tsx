import Image from "next/image";
import { Button } from "@/src/components/ui/Button";

interface UserCardProps {
	name: string;
	avatar: string;
	onClick: () => void;
}

const UserCard = ({ name, avatar, onClick }: UserCardProps) => {
	return (
		<Button type="button" variant="outline-default"
			className="h-auto! w-full flex-col gap-3 px-4! py-2 bg-neutral"
			onClick={onClick}>
			<Image src={avatar} alt="" width={80} height={80} className="aspect-square w-20 max-w-full rounded-full object-cover" />
			<span>{name}</span>
		</Button>
	);
};

export default UserCard;
