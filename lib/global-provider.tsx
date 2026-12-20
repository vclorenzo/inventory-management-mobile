import { useMeQuery } from '@/state/internal/authApi';
import { createContext, ReactNode, useContext, useMemo } from 'react';

interface User {
	userId: string;
	avatar: string;
	name: string;
	email: string;
	role: string;
	hasPassword: boolean;
}

interface GlobalContextType {
	isLoggedIn: boolean;
	user: User | null;
	loading: boolean;
	refetch: () => Promise<void>;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider = ({ children }: { children: ReactNode }) => {
	const { data, isLoading, isError, refetch } = useMeQuery();

	const user = useMemo<User | null>(() => {
		if (isError || !data?.data) return null;
		return {
			userId: data.data.userId,
			name: data.data.name,
			email: data.data.email,
			role: data.data.role,
			hasPassword: data.data.hasPassword,
			avatar: '',
		};
	}, [data, isError]);

	const isLoggedIn = !!user;

	const handleRefetch = async () => {
		await refetch();
	};

	return (
		<GlobalContext.Provider
			value={{
				isLoggedIn,
				user,
				loading: isLoading,
				refetch: handleRefetch,
			}}
		>
			{children}
		</GlobalContext.Provider>
	);
};

export const useGlobalContext = (): GlobalContextType => {
	const context = useContext(GlobalContext);
	if (!context) {
		throw new Error('useGlobalContext must be used within a GlobalProvider');
	}

	return context;
};

export default GlobalProvider;
