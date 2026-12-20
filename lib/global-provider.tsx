import { useMeQuery } from '@/state/internal/authApi';
import { SignInResponse } from '@/types/pages/Auth';
import {
	createContext,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react';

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
	commitAuth: (data: SignInResponse['data']) => void;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider = ({ children }: { children: ReactNode }) => {
	const { data, isLoading, isError, isUninitialized, refetch } = useMeQuery();
	const [authUser, setAuthUser] = useState<User | null>(null);
	const [hasResolvedInitialAuth, setHasResolvedInitialAuth] = useState(false);

	useEffect(() => {
		if (!isUninitialized && !isLoading) {
			setHasResolvedInitialAuth(true);
		}
	}, [isUninitialized, isLoading]);

	useEffect(() => {
		if (!isError && data?.data && authUser) {
			setAuthUser(null);
		}
	}, [data, isError, authUser]);

	const commitAuth = useCallback((authData: SignInResponse['data']) => {
		setAuthUser({
			userId: authData.userId ?? '',
			name: authData.name,
			email: authData.email,
			role: authData.role,
			hasPassword: true,
			avatar: '',
		});
	}, []);

	const user = useMemo<User | null>(() => {
		if (!isError && data?.data) {
			return {
				userId: data.data.userId,
				name: data.data.name,
				email: data.data.email,
				role: data.data.role,
				hasPassword: data.data.hasPassword,
				avatar: '',
			};
		}
		return authUser;
	}, [data, isError, authUser]);

	const isLoggedIn = !!user;

	const handleRefetch = async () => {
		await refetch();
	};

	return (
		<GlobalContext.Provider
			value={{
				isLoggedIn,
				user,
				loading: isLoading && !hasResolvedInitialAuth,
				refetch: handleRefetch,
				commitAuth,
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
