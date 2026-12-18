import { createContext, ReactNode, useContext } from 'react';
import { getCurrentUser } from './api';
import { useFetch } from './useFetch';

interface User {
	avatar: string;
	name: string;
}

interface GlobalContextType {
	isLoggedIn: boolean;
	user: User | null;
	loading: boolean;
	refetch: () => Promise<void>;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider = ({ children }: { children: ReactNode }) => {
	const {
		data: user,
		loading,
		refetch,
	} = useFetch({
		fn: getCurrentUser,
	});

	const isLoggedIn = !!user;

	return (
		<GlobalContext.Provider
			value={{
				isLoggedIn,
				user,
				loading,
				refetch,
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
