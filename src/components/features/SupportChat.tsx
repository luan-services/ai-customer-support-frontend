import { useEffect, useRef, useState, type FormEvent } from "react";
import { SpinnerIcon } from "../icons/SpinnerIcon";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import type {
	Conversation,
	ConversationTurn,
	DraftReplyResult,
	ReplyStatus,
	SupportMessage,
	SupportRequest,
} from "@/src/constants/interfaces";
import { ApiError } from "@/src/lib/api-error";

type Recovery = "retry" | "draft-reply";

const missingApiUrl = "Configure NEXT_PUBLIC_API_URL para acessar a API.";

const reviewRequired = (replyStatus: ReplyStatus) => replyStatus === "NEEDS_REVIEW";

const getRecovery = ({ status, replyError }: SupportRequest): Recovery | null => {
	if (status === "FAILED") {
		return "retry";
	}
	return replyError ? "draft-reply" : null;
};

const handleConnectionError = () => {
	throw new Error("Não foi possível conectar à API de atendimento.");
};

function checkResponse(response: Response) {
	if (response.ok) {
		return;
	}

	const message = response.status === 503
		? "A resposta automática está temporariamente indisponível."
		: `A API retornou um erro (HTTP ${response.status}).`;
	throw new ApiError(message, response.status);
}

type SupportChatProps = {
	userId: string;
	orderId: string;
	orderNumber: string;
	onReset: () => void;
};

export const SupportChat = ({ userId, orderId, orderNumber, onReset }: SupportChatProps) => {
	const [requestId, setRequestId] = useState("");
	const [messages, setMessages] = useState<SupportMessage[]>([]);
	const [needsReview, setNeedsReview] = useState(false);
	const [recovery, setRecovery] = useState<Recovery | null>(null);
	const [busy, setBusy] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const operationInProgress = useRef(false);

	const [draft, setDraft] = useState("");
	const historyRef = useRef<HTMLOListElement>(null);
	const composerDisabled = Boolean(busy || recovery === "retry");

	useEffect(() => {
		const history = historyRef.current;
		if (history) {
			history.scrollTop = history.scrollHeight;
		}
	}, [messages]);

	const runOperation = async (status: string, operation: () => Promise<void>) => {
		if (operationInProgress.current) {
			return false;
		}
		operationInProgress.current = true;
		setBusy(status);
		setError(null);
		try {
			if (!process.env.NEXT_PUBLIC_API_URL) {
				throw new Error(missingApiUrl);
			}
			await operation();
			return true;
		} catch (error) {
			setError(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
			return false;
		} finally {
			operationInProgress.current = false;
			setBusy(null);
		}
	};

	const sendMessage = async (message: string) => {
		return runOperation("Enviando mensagem…", async () => {
			if (requestId) {
				const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/support-requests/${requestId}/messages`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ message }),
				}).catch(handleConnectionError);
				checkResponse(response);
				const turn: ConversationTurn = await response.json();
				setMessages((history) => [...history, turn.message, ...(turn.reply ? [turn.reply] : [])]);
				if (reviewRequired(turn.replyStatus)) {
					setNeedsReview(true);
				}
				setRecovery(turn.replyError ? "draft-reply" : null);
				return;
			}

			const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/support-requests`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ userId, orderId, message }),
			}).catch(handleConnectionError);
			checkResponse(response);
			const request: SupportRequest = await response.json();
			const opening: SupportMessage[] = [{ id: "opening-customer", role: "CUSTOMER", message }];
			if (request.reply !== null) {
				opening.push({ id: "opening-assistant", role: "ASSISTANT", message: request.reply });
			}
			setRequestId(request.id);
			setMessages(opening);
			setNeedsReview(reviewRequired(request.replyStatus));
			setRecovery(getRecovery(request));
		});
	};

	const refreshHistory = async (id: string) => {
		const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/support-requests/${id}`).catch(handleConnectionError);
		checkResponse(response);
		const conversation: Conversation = await response.json();
		setMessages(conversation.messages);
		setNeedsReview(reviewRequired(conversation.replyStatus));
		if (conversation.status === "FAILED") {
			setRecovery("retry");
		}
		if (reviewRequired(conversation.replyStatus)) {
			setRecovery(null);
		}
	};

	const recover = () => {
		if (!requestId || !recovery) {
			return;
		}

		void runOperation("Aguarde, tentando novamente…", async () => {
			const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/support-requests/${requestId}/${recovery}`, { method: "POST" }).catch(handleConnectionError);
			checkResponse(response);
			if (recovery === "retry") {
				const request: SupportRequest = await response.json();
				setRecovery(getRecovery(request));
				setNeedsReview(reviewRequired(request.replyStatus));
				if (request.status === "FAILED") {
					throw new Error("A triagem ainda está indisponível. Tente novamente em instantes.");
				}
			} else {
				const result: DraftReplyResult = await response.json();
				setRecovery(null);
				setNeedsReview(reviewRequired(result.status));
			}
			await refreshHistory(requestId);
		});
	};

	const handleRefresh = () => {
		void runOperation("Carregando histórico…", () => refreshHistory(requestId));
	};

	const handleReset = () => {
		if (!operationInProgress.current) {
			onReset();
		}
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const message = draft.trim();
		if (composerDisabled || !message) {
			return;
		}
		if (await sendMessage(message)) {
			setDraft("");
		}
	};

	return (
		<section className="flex min-h-0 w-full flex-1 flex-col gap-4" aria-labelledby="support-order">
			<header className="flex shrink-0 flex-wrap items-center gap-2 pt-4">
				<h2 id="support-order" className="min-w-0 wrap-anywhere text-base font-semibold">
					Pedido {orderNumber}
				</h2>
				{needsReview && <Badge>Em revisão humana</Badge>}
			</header>

			<ol ref={historyRef} aria-label="Histórico da conversa" aria-live="polite"
				className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain rounded-md border border-default-border p-3">
				{messages.length === 0 && (
					<li className="text-sm text-muted-fg">Envie uma mensagem sobre o pedido para começar.</li>
				)}
				{messages.map(({ id, role, message }) => (
					<li key={id} className={`w-fit max-w-[90%] rounded-md border px-3 py-2 text-sm ${
						role === "CUSTOMER"
							? "ml-auto border-primary-border bg-primary text-primary-fg"
							: "border-default-border bg-neutral text-default-fg"
					}`}>
						<span className="block text-xs font-semibold">{role === "CUSTOMER" ? "Você" : "Assistente"}</span>
						<p className="whitespace-pre-wrap wrap-anywhere">{message}</p>
					</li>
				))}
			</ol>

			{busy && (
				<div role="status" className="flex items-center gap-2 text-sm text-muted-fg">
					<span aria-hidden="true"><SpinnerIcon size={16} /></span>
					{busy}
				</div>
			)}
			{error && <p role="alert" className="text-sm text-danger-fg">{error}</p>}
			{recovery && (
				<p role="status" className="text-xs text-muted-fg">
					{recovery === "retry"
						? "Sua mensagem foi salva. A triagem precisa ser refeita para continuar."
						: "Sua mensagem foi salva. A resposta automática está indisponível."}
				</p>
			)}
			{requestId && (
				<div className="flex flex-wrap gap-2">
					{recovery && (
						<Button type="button" variant="outline" size="sm" disabled={Boolean(busy)} onClick={recover}>
							{recovery === "retry" ? "Tentar novamente" : "Tentar gerar resposta"}
						</Button>
					)}
					<Button type="button" variant="ghost-default" size="sm" disabled={Boolean(busy)} onClick={handleRefresh}>
						Atualizar histórico
					</Button>
				</div>
			)}

			<footer className="flex shrink-0 flex-col gap-3 border-t border-default-border pt-3">
				<form onSubmit={handleSubmit} className="flex flex-col gap-2">
					<label htmlFor="support-message" className="text-sm font-medium">Mensagem</label>
					<div className="flex items-end gap-2">
						<textarea id="support-message" rows={2} value={draft} disabled={composerDisabled}
							onChange={(event) => setDraft(event.target.value)}
							className="min-w-0 flex-1 resize-none rounded-md border border-default-border bg-neutral px-3 py-2 text-sm text-default-fg transition focus:border-primary-accent-border focus:shadow-ring-primary focus:outline-none disabled:opacity-50" />
						<Button type="submit" variant="primary" disabled={composerDisabled || !draft.trim()}>Enviar</Button>
					</div>
				</form>
				<Button type="button" variant="ghost-default" size="sm" className="self-center"
					disabled={Boolean(busy)} onClick={handleReset}>
					Novo atendimento
				</Button>
			</footer>
		</section>
	);
};
