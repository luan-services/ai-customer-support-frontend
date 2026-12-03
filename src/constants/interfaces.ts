export interface User {
	id: string;
	name: string;
	avatar: string;
}

export type OrderStatus = "PROCESSING" | "IN_TRANSIT" | "DELIVERED";

export interface Order {
	id: string;
	number: string;
	image: string;
	status: OrderStatus;
}

export interface SupportMessage {
	id: string;
	role: "CUSTOMER" | "ASSISTANT";
	message: string;
}

export type ReplyStatus = "DRAFTED" | "NEEDS_REVIEW" | null;

export interface SupportRequest {
	id: string;
	status: "PENDING" | "ANALYZED" | "FAILED";
	replyStatus: ReplyStatus;
	reply: string | null;
	replyError?: string;
}

export interface Conversation extends SupportRequest {
	messages: SupportMessage[];
}

export interface ConversationTurn {
	message: SupportMessage;
	reply: SupportMessage | null;
	replyStatus: ReplyStatus;
	replyError?: string;
}

export interface DraftReplyResult {
	status: ReplyStatus;
}
