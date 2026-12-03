"use client";

import { useEffect, useRef, useState } from "react";
import type { Order, User } from "@/src/constants/interfaces";
import { ApiError } from "@/src/lib/api-error";
import { SupportChat } from "./SupportChat";
import { SupportOrderSelection } from "./SupportOrderSelection";
import { SupportUserSelection } from "./SupportUserSelection";

export const SupportFlow = () => {
	const [users, setUsers] = useState<User[]>([]);
	const [loadingUsers, setLoadingUsers] = useState(true);
	const [usersError, setUsersError] = useState<string | null>(null);
	const [usersAttempt, setUsersAttempt] = useState(0);
	const [userId, setUserId] = useState("");
	const [orders, setOrders] = useState<Order[]>([]);
	const [orderId, setOrderId] = useState("");
	const [loadingOrders, setLoadingOrders] = useState(false);
	const ordersRequest = useRef<AbortController | null>(null);

	const [error, setError] = useState<string | null>(null);
	const selectedUser = users.find((user) => user.id === userId);
	const selectedOrder = orders.find((order) => order.id === orderId);

	useEffect(() => {
		const controller = new AbortController();

		const loadUsers = async () => {
			try {
				if (!process.env.NEXT_PUBLIC_API_URL) {
					throw new Error("Configure NEXT_PUBLIC_API_URL para acessar a API.");
				}

				const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
					signal: controller.signal,
				}).catch(() => {
					throw new Error("Não foi possível conectar à API de atendimento.");
				});
				if (!response.ok) {
					throw new ApiError(`Não foi possível carregar os usuários (HTTP ${response.status}).`, response.status);
				}

				const result: User[] = await response.json();
				if (!controller.signal.aborted) {
					setUsers(result);
				}
			} catch (error) {
				if (!controller.signal.aborted) {
					if (error instanceof Error) {
						setUsersError(error.message);
						return;
					} 
					setUsersError("Não foi possível carregar os usuários.");
				}
			} finally {
				if (!controller.signal.aborted) {
					setLoadingUsers(false);
				}
			}
		};

		loadUsers();
		return () => {
			controller.abort();
		}
	}, [usersAttempt]);

	const loadOrders = async (customerId: string) => {
		ordersRequest.current?.abort();
		const controller = new AbortController();
		ordersRequest.current = controller;
		setUserId(customerId);
		setOrderId("");
		setOrders([]);
		setLoadingOrders(true);
		setError(null);

		try {
			if (!process.env.NEXT_PUBLIC_API_URL) {
				throw new Error("Configure NEXT_PUBLIC_API_URL para acessar a API.");
			}
			const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${customerId}/orders`, { signal: controller.signal }).catch(() => {
				throw new Error("Não foi possível conectar à API de atendimento.");
			});
			if (!response.ok) {
				const message = response.status === 503
					? "A resposta automática está temporariamente indisponível."
					: `A API retornou um erro (HTTP ${response.status}).`;
				throw new ApiError(message, response.status);
			}
			const result: Order[] = await response.json();
			if (!controller.signal.aborted) {
				setOrders(result);
			}
		} catch (error) {
			if (!controller.signal.aborted) {
				if (error instanceof Error) {
					setError(error.message);
					return;
				} 
				setError("Não foi possível carregar os pedidos.");
			}
		} finally {
			if (!controller.signal.aborted) {
				ordersRequest.current = null;
				setLoadingOrders(false);
			}
		}
	};

	const handleReset = () => {
		ordersRequest.current?.abort();
		ordersRequest.current = null;
		setUserId("");
		setOrderId("");
		setOrders([]);
		setLoadingOrders(false);
		setError(null);
	};

	if (selectedOrder) {
		return (
			<SupportChat
				key={selectedOrder.id}
				userId={userId}
				orderId={selectedOrder.id}
				orderNumber={selectedOrder.number}
				onReset={handleReset}
			/>
		);
	}

	if (selectedUser) {
		return (
			<SupportOrderSelection
				userName={selectedUser.name}
				orders={orders}
				loading={loadingOrders}
				error={error}
				onSelect={setOrderId}
				onRetry={() => {
					void loadOrders(selectedUser.id);
				}}
				onBack={handleReset}
			/>
		);
	}

	return (
		<SupportUserSelection
			users={users}
			loading={loadingUsers}
			error={usersError}
			onRetry={() => {
				setLoadingUsers(true);
				setUsersError(null);
				setUsersAttempt((attempt) => attempt + 1);
			}}
			onSelect={(id) => {
				void loadOrders(id);
			}}
		/>
	);
};
