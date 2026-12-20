import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { validatePassword } from '@/constants/PasswordPolicy';
import { useGlobalContext } from '@/lib/global-provider';
import {
	useNewPasswordMutation,
	useSignInMutation,
} from '@/state/internal/authApi';
import { getApiErrorMessage, isNewPasswordChallenge } from '@/utils/apiError';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GOOGLE_ERROR_MESSAGE =
	'Google sign-in failed. Please try again or use your email and password.';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLASS =
	'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700';

export default function Login() {
	const router = useRouter();
	const params = useLocalSearchParams<{ error?: string }>();
	const { refetch, commitAuth, loading, isLoggedIn } = useGlobalContext();

	const [signIn, { isLoading: isSignInLoading }] = useSignInMutation();
	const [newPassword, { isLoading: isNewPasswordLoading }] =
		useNewPasswordMutation();

	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [fieldErrors, setFieldErrors] = useState<{
		email?: string;
		password?: string;
	}>({});

	const [newPasswordValue, setNewPasswordValue] = useState('');
	const [confirmPasswordValue, setConfirmPasswordValue] = useState('');
	const [newPasswordErrors, setNewPasswordErrors] = useState<{
		password?: string;
		confirmPassword?: string;
	}>({});

	const [error, setError] = useState<string | null>(null);
	const [isNewPasswordStep, setIsNewPasswordStep] = useState(false);

	if (!loading && isLoggedIn) return <Redirect href="/" />;

	const hasGoogleError = params.error === 'google_failed';

	function validateSignIn(): boolean {
		const nextErrors: { email?: string; password?: string } = {};
		const trimmedEmail = email.trim();

		if (!trimmedEmail) {
			nextErrors.email = 'Email is required';
		} else if (!EMAIL_PATTERN.test(trimmedEmail)) {
			nextErrors.email = 'Please enter a valid email address';
		}

		if (!password) {
			nextErrors.password = 'Password is required';
		}

		setFieldErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	}

	async function onSubmit() {
		setError(null);
		if (!validateSignIn()) return;

		try {
			const response = await signIn({
				email: email.trim(),
				password,
			}).unwrap();
			commitAuth(response.data);
			try {
				await refetch();
			} catch {
				// /auth/me enrichment is best-effort; sign-in response is authoritative.
			}
			router.replace('/');
		} catch (err: unknown) {
			if (isNewPasswordChallenge(err)) {
				setIsNewPasswordStep(true);
				return;
			}
			setError(
				getApiErrorMessage(err, 'Login failed. Please check your credentials.'),
			);
		}
	}

	function validateNewPasswordStep(): boolean {
		const nextErrors: { password?: string; confirmPassword?: string } = {};

		if (!newPasswordValue) {
			nextErrors.password = 'Password is required';
		} else {
			const validationResult = validatePassword(newPasswordValue);
			if (validationResult !== true) {
				nextErrors.password = validationResult;
			}
		}

		if (!confirmPasswordValue) {
			nextErrors.confirmPassword = 'Please confirm your password';
		} else if (confirmPasswordValue !== newPasswordValue) {
			nextErrors.confirmPassword = 'Passwords do not match';
		}

		setNewPasswordErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	}

	async function onNewPasswordSubmit() {
		setError(null);
		if (!validateNewPasswordStep()) return;

		try {
			const response = await newPassword({
				password: newPasswordValue,
			}).unwrap();
			commitAuth(response.data);
			try {
				await refetch();
			} catch {
				// /auth/me enrichment is best-effort; new-password response is authoritative.
			}
			router.replace('/');
		} catch (err: unknown) {
			setError(
				getApiErrorMessage(
					err,
					'Could not set your new password. Please try again.',
				),
			);
		}
	}

	return (
		<SafeAreaView className="flex-1 bg-gray-50">
			<KeyboardAvoidingView
				behavior={Platform.OS === 'ios' ? 'padding' : undefined}
				className="flex-1"
			>
				<ScrollView
					contentContainerStyle={{
						flexGrow: 1,
						justifyContent: 'center',
						alignItems: 'center',
						paddingHorizontal: 24,
						paddingVertical: 28,
					}}
					keyboardShouldPersistTaps="handled"
				>
					<View className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
						{isNewPasswordStep ? (
							<>
								<View className="mb-6">
									<Text className="text-2xl font-semibold text-gray-900">
										Set a new password
									</Text>
									<Text className="mt-1 text-sm text-gray-500">
										Your account needs a new password before you continue.
									</Text>
								</View>

								<View className="flex flex-col gap-4">
									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											New password
										</Text>
										<TextInput
											value={newPasswordValue}
											onChangeText={(text) => {
												setNewPasswordValue(text);
												if (newPasswordErrors.password) {
													setNewPasswordErrors((prev) => ({
														...prev,
														password: undefined,
													}));
												}
											}}
											secureTextEntry
											autoCapitalize="none"
											autoComplete="new-password"
											textContentType="newPassword"
											className={INPUT_CLASS}
										/>
										{newPasswordErrors.password ? (
											<Text className="text-sm text-red-600">
												{newPasswordErrors.password}
											</Text>
										) : null}
									</View>

									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											Confirm new password
										</Text>
										<TextInput
											value={confirmPasswordValue}
											onChangeText={(text) => {
												setConfirmPasswordValue(text);
												if (newPasswordErrors.confirmPassword) {
													setNewPasswordErrors((prev) => ({
														...prev,
														confirmPassword: undefined,
													}));
												}
											}}
											secureTextEntry
											autoCapitalize="none"
											autoComplete="new-password"
											textContentType="newPassword"
											className={INPUT_CLASS}
										/>
										{newPasswordErrors.confirmPassword ? (
											<Text className="text-sm text-red-600">
												{newPasswordErrors.confirmPassword}
											</Text>
										) : null}
									</View>

									{error ? (
										<Text className="text-sm text-red-600">{error}</Text>
									) : null}

									<TouchableOpacity
										onPress={onNewPasswordSubmit}
										disabled={isNewPasswordLoading}
										activeOpacity={0.8}
										className={`h-10 w-full items-center justify-center rounded-lg ${
											isNewPasswordLoading ? 'bg-blue-300' : 'bg-blue-500'
										}`}
									>
										<Text className="text-sm font-medium text-white">
											Save and continue
										</Text>
									</TouchableOpacity>
								</View>
							</>
						) : (
							<>
								<View className="mb-6">
									<Text className="text-2xl font-semibold text-gray-900">
										Sign in
									</Text>
									<Text className="mt-1 text-sm text-gray-500">
										Use your account to continue.
									</Text>
								</View>

								{hasGoogleError ? (
									<View className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
										<Text className="text-sm text-red-600">
											{GOOGLE_ERROR_MESSAGE}
										</Text>
									</View>
								) : null}

								<View className="flex flex-col gap-4">
									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											Email
										</Text>
										<TextInput
											value={email}
											onChangeText={(text) => {
												setEmail(text);
												if (fieldErrors.email) {
													setFieldErrors((prev) => ({
														...prev,
														email: undefined,
													}));
												}
											}}
											keyboardType="email-address"
											autoCapitalize="none"
											autoComplete="email"
											textContentType="emailAddress"
											className={INPUT_CLASS}
										/>
										{fieldErrors.email ? (
											<Text className="text-sm text-red-600">
												{fieldErrors.email}
											</Text>
										) : null}
									</View>

									<View className="flex flex-col gap-2">
										<View className="flex-row items-center justify-between">
											<Text className="text-sm font-semibold text-gray-900">
												Password
											</Text>
											<TouchableOpacity
												onPress={() => router.push('/forgot-password')}
											>
												<Text className="text-sm text-blue-600">
													Forgot password?
												</Text>
											</TouchableOpacity>
										</View>
										<TextInput
											value={password}
											onChangeText={(text) => {
												setPassword(text);
												if (fieldErrors.password) {
													setFieldErrors((prev) => ({
														...prev,
														password: undefined,
													}));
												}
											}}
											secureTextEntry
											autoCapitalize="none"
											autoComplete="password"
											textContentType="password"
											onSubmitEditing={onSubmit}
											className={INPUT_CLASS}
										/>
										{fieldErrors.password ? (
											<Text className="text-sm text-red-600">
												{fieldErrors.password}
											</Text>
										) : null}
									</View>

									{error ? (
										<Text className="text-sm text-red-600">{error}</Text>
									) : null}

									<TouchableOpacity
										onPress={onSubmit}
										disabled={isSignInLoading}
										activeOpacity={0.8}
										className={`h-10 w-full items-center justify-center rounded-lg ${
											isSignInLoading ? 'bg-blue-300' : 'bg-blue-500'
										}`}
									>
										<Text className="text-sm font-medium text-white">
											Login
										</Text>
									</TouchableOpacity>
								</View>

								<View className="my-5 flex-row items-center gap-3">
									<View className="h-px flex-1 bg-gray-200" />
									<Text className="text-sm text-gray-600">or</Text>
									<View className="h-px flex-1 bg-gray-200" />
								</View>

								<GoogleSignInButton
									disabled={isSignInLoading}
									onAuthComplete={async () => {
										await refetch();
										router.replace('/');
									}}
									onError={(message) => setError(message)}
								/>

								<View className="mt-6 flex-row justify-center">
									<Text className="text-xs text-gray-500">
										Don’t have an account? Sign up{' '}
									</Text>
									<TouchableOpacity onPress={() => router.push('/signup')}>
										<Text className="text-xs text-blue-600">here</Text>
									</TouchableOpacity>
								</View>
							</>
						)}
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}
