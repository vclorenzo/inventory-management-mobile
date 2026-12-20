import icons from '@/constants/icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Image, Platform, Text, TouchableOpacity } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

interface GoogleSignInButtonProps {
	label?: string;
	disabled?: boolean;
	onAuthComplete?: () => void;
	onError?: (message: string) => void;
}

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').replace(
	/\/+$/,
	'',
);

export default function GoogleSignInButton({
	label = 'Continue with Google',
	disabled = false,
	onAuthComplete,
	onError,
}: GoogleSignInButtonProps) {
	async function handlePress() {
		if (!API_BASE_URL) {
			onError?.(
				'API base URL is not configured. Set EXPO_PUBLIC_API_BASE_URL in .env.',
			);
			return;
		}

		const redirectUrl =
			Platform.OS === 'web'
				? `${window.location.origin}/`
				: 'http://localhost:8081/';
		const authUrl = `${API_BASE_URL}/auth/google?redirect=${encodeURIComponent(redirectUrl)}`;

		if (Platform.OS === 'web') {
			window.location.assign(authUrl);
			return;
		}

		try {
			const result = await WebBrowser.openAuthSessionAsync(
				authUrl,
				redirectUrl,
			);
			if (result.type === 'success') {
				onAuthComplete?.();
			}
		} catch {
			onError?.(
				'Google sign-in failed. Please try again or use your email and password.',
			);
		}
	}

	return (
		<TouchableOpacity
			onPress={handlePress}
			disabled={disabled}
			activeOpacity={0.8}
			className="flex-row h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-gray-50"
		>
			<Image
				source={icons.google}
				style={{ width: 18, height: 18 }}
				resizeMode="contain"
			/>
			<Text className="text-sm font-semibold text-gray-800">{label}</Text>
		</TouchableOpacity>
	);
}
