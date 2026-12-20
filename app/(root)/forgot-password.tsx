import { validatePassword } from '@/constants/PasswordPolicy';
import { useGlobalContext } from '@/lib/global-provider';
import {
	useConfirmForgotPasswordMutation,
	useForgotPasswordMutation,
} from '@/state/internal/authApi';
import { getApiErrorMessage } from '@/utils/apiError';
import { Redirect, useRouter } from 'expo-router';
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^\d{6}$/;

const INPUT_CLASS =
	'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700';

export default function ForgotPassword() {
	const router = useRouter();
	const { loading, isLoggedIn } = useGlobalContext();

	const [requestReset, { isLoading: isRequesting }] =
		useForgotPasswordMutation();
	const [confirmReset, { isLoading: isConfirming }] =
		useConfirmForgotPasswordMutation();

	const [emailInput, setEmailInput] = useState('');
	const [emailError, setEmailError] = useState<string | undefined>(undefined);
	const [email, setEmail] = useState<string | null>(null);

	const [code, setCode] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [resetErrors, setResetErrors] = useState<{
		code?: string;
		password?: string;
		confirmPassword?: string;
	}>({});

	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	if (!loading && isLoggedIn) return <Redirect href="/" />;

	async function onRequest() {
		if (isRequesting) return;
		setError(null);
		setNotice(null);

		const trimmed = emailInput.trim();
		if (!trimmed) {
			setEmailError('Email is required');
			return;
		}
		if (!EMAIL_PATTERN.test(trimmed)) {
			setEmailError('Enter a valid email address');
			return;
		}
		setEmailError(undefined);

		try {
			const response = await requestReset({ email: trimmed }).unwrap();
			setEmail(trimmed);
			setNotice(response.message);
		} catch (err: unknown) {
			setError(
				getApiErrorMessage(err, 'Could not send a reset code. Try again.'),
			);
		}
	}

	function validateReset(): boolean {
		const nextErrors: typeof resetErrors = {};

		if (!code.trim()) {
			nextErrors.code = 'Code is required';
		} else if (!CODE_PATTERN.test(code.trim())) {
			nextErrors.code = 'Enter the 6-digit code';
		}

		if (!password) {
			nextErrors.password = 'Password is required';
		} else {
			const result = validatePassword(password);
			if (result !== true) {
				nextErrors.password = result;
			}
		}

		if (!confirmPassword) {
			nextErrors.confirmPassword = 'Please confirm your password';
		} else if (confirmPassword !== password) {
			nextErrors.confirmPassword = 'Passwords do not match';
		}

		setResetErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	}

	async function onConfirm() {
		if (isConfirming || !email) return;
		setError(null);
		if (!validateReset()) return;

		try {
			await confirmReset({
				email,
				code: code.trim(),
				password,
			}).unwrap();
			router.replace('/login');
		} catch (err: unknown) {
			setError(getApiErrorMessage(err, 'Could not reset your password.'));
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
						<View className="mb-6">
							<Text className="text-2xl font-semibold text-gray-900">
								Reset password
							</Text>
							<Text className="mt-1 text-sm text-gray-500">
								{email
									? 'Enter the code we emailed you and choose a new password.'
									: 'Enter your email and we will send you a reset code.'}
							</Text>
						</View>

						{notice ? (
							<Text className="mb-4 text-sm text-gray-600">{notice}</Text>
						) : null}
						{error ? (
							<Text className="mb-4 text-sm text-red-600">{error}</Text>
						) : null}

						{email ? (
							<View className="flex flex-col gap-4">
								<View className="flex flex-col gap-2">
									<Text className="text-sm font-semibold text-gray-900">
										Reset code
									</Text>
									<TextInput
										value={code}
										onChangeText={(text) => {
											setCode(text);
											if (error) setError(null);
											if (resetErrors.code) {
												setResetErrors((prev) => ({
													...prev,
													code: undefined,
												}));
											}
										}}
										keyboardType="number-pad"
										maxLength={6}
										autoComplete="one-time-code"
										textContentType="oneTimeCode"
										className={`${INPUT_CLASS} tracking-widest`}
									/>
									{resetErrors.code ? (
										<Text className="text-sm text-red-600">
											{resetErrors.code}
										</Text>
									) : null}
								</View>

								<View className="flex flex-col gap-2">
									<Text className="text-sm font-semibold text-gray-900">
										New password
									</Text>
									<TextInput
										value={password}
										onChangeText={(text) => {
											setPassword(text);
											if (error) setError(null);
											if (resetErrors.password) {
												setResetErrors((prev) => ({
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
									{resetErrors.password ? (
										<Text className="text-sm text-red-600">
											{resetErrors.password}
										</Text>
									) : null}
								</View>

								<View className="flex flex-col gap-2">
									<Text className="text-sm font-semibold text-gray-900">
										Confirm new password
									</Text>
									<TextInput
										value={confirmPassword}
										onChangeText={(text) => {
											setConfirmPassword(text);
											if (error) setError(null);
											if (resetErrors.confirmPassword) {
												setResetErrors((prev) => ({
													...prev,
													confirmPassword: undefined,
												}));
											}
										}}
										secureTextEntry
										autoCapitalize="none"
										autoComplete="new-password"
										textContentType="newPassword"
										onSubmitEditing={onConfirm}
										className={INPUT_CLASS}
									/>
									{resetErrors.confirmPassword ? (
										<Text className="text-sm text-red-600">
											{resetErrors.confirmPassword}
										</Text>
									) : null}
								</View>

								<TouchableOpacity
									onPress={onConfirm}
									disabled={isConfirming}
									activeOpacity={0.8}
									className={`h-10 w-full items-center justify-center rounded-lg ${
										isConfirming ? 'bg-blue-300' : 'bg-blue-500'
									}`}
								>
									<Text className="text-sm font-medium text-white">
										Reset password
									</Text>
								</TouchableOpacity>
							</View>
						) : (
							<View className="flex flex-col gap-4">
								<View className="flex flex-col gap-2">
									<Text className="text-sm font-semibold text-gray-900">
										Email
									</Text>
									<TextInput
										value={emailInput}
										onChangeText={(text) => {
											setEmailInput(text);
											if (error) setError(null);
											if (emailError) setEmailError(undefined);
										}}
										keyboardType="email-address"
										autoCapitalize="none"
										autoComplete="email"
										textContentType="emailAddress"
										onSubmitEditing={onRequest}
										className={INPUT_CLASS}
									/>
									{emailError ? (
										<Text className="text-sm text-red-600">{emailError}</Text>
									) : null}
								</View>

								<TouchableOpacity
									onPress={onRequest}
									disabled={isRequesting}
									activeOpacity={0.8}
									className={`h-10 w-full items-center justify-center rounded-lg ${
										isRequesting ? 'bg-blue-300' : 'bg-blue-500'
									}`}
								>
									<Text className="text-sm font-medium text-white">
										Send reset code
									</Text>
								</TouchableOpacity>
							</View>
						)}

						<View className="mt-6 flex-row justify-center">
							<Text className="text-xs text-gray-500">Remembered it? </Text>
							<TouchableOpacity onPress={() => router.replace('/login')}>
								<Text className="text-xs text-blue-600">Back to sign in</Text>
							</TouchableOpacity>
						</View>
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}
