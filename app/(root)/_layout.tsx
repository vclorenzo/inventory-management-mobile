import { Redirect, Slot, usePathname } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGlobalContext } from '@/lib/global-provider';

export default function AppLayout() {
	const { loading, isLoggedIn } = useGlobalContext();
	const pathname = usePathname();

	if (loading) {
		return (
			<SafeAreaView className="bg-white h-full flex justify-center items-center">
				<ActivityIndicator className="text-primary-300" size="large" />
			</SafeAreaView>
		);
	}

	const PUBLIC_ROUTES = ['/login', '/signup', '/forgot-password'];
	if (!isLoggedIn && !PUBLIC_ROUTES.includes(pathname)) {
		return <Redirect href="/login" />;
	}

	return <Slot />;
}
