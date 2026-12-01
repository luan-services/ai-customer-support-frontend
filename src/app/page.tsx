import { SupportScreen } from "@/src/components/layout/SupportScreen"
import { SupportFlow } from "@/src/components/features/SupportFlow"

export default function Home() {
	return (
		<div className="flex flex-col flex-1 items-center justify-center font-sans bg-default text-default-fg">
			<main className="flex flex-col w-full items-center justify-between p-4">
				<SupportScreen>
					<SupportFlow />
				</SupportScreen>
			</main>
		</div>
	);
}
