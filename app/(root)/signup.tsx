import { validatePassword } from '@/constants/PasswordPolicy';
import { useGlobalContext } from '@/lib/global-provider';
import {
	useConfirmSignUpMutation,
	useResendSignUpMutation,
	useSignUpMutation,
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

const ROLE_OPTIONS: { label: string; value: 'user' | 'admin' }[] = [
	{ label: 'User', value: 'user' },
	{ label: 'Admin', value: 'admin' },
];

export default function Signup() {
	const router = useRouter();
	const { loading, isLoggedIn } = useGlobalContext();

	const [signUp, { isLoading: isSignUpLoading }] = useSignUpMutation();
	const [confirmSignUp, { isLoading: isConfirming }] =
		useConfirmSignUpMutation();
	const [resendSignUp, { isLoading: isResending }] = useResendSignUpMutation();

	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [role, setRole] = useState<'user' | 'admin' | ''>('');
	const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [fieldErrors, setFieldErrors] = useState<{
		name?: string;
		email?: string;
		role?: string;
		password?: string;
		confirmPassword?: string;
	}>({});

	const [code, setCode] = useState('');
	const [codeError, setCodeError] = useState<string | undefined>(undefined);

	const [error, setError] = useState<string | null>(null);
	const [info, setInfo] = useState<string | null>(null);
	const [pendingEmail, setPendingEmail] = useState<string | null>(null);
	const [pendingUsername, setPendingUsername] = useState<string | null>(null);

	if (!loading && isLoggedIn) return <Redirect href="/" />;

	function validateSignUp(): boolean {
		const nextErrors: typeof fieldErrors = {};

		if (!name.trim()) {
			nextErrors.name = 'Name is required';
		}

		const trimmedEmail = email.trim();
		if (!trimmedEmail) {
			nextErrors.email = 'Email is required';
		} else if (!EMAIL_PATTERN.test(trimmedEmail)) {
			nextErrors.email = 'Please enter a valid email address';
		}

		if (role !== 'user' && role !== 'admin') {
			nextErrors.role = 'Role is required';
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

		setFieldErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	}

	async function onSubmit() {
		if (isSignUpLoading) return;
		setError(null);
		setInfo(null);
		if (!validateSignUp()) return;
		if (role !== 'user' && role !== 'admin') return;

		try {
			const response = await signUp({
				name: name.trim(),
				email: email.trim(),
				password,
				role,
			}).unwrap();
			setPendingUsername(response.data.username);
			setPendingEmail(response.data.email);
		} catch (err: unknown) {
			setError(getApiErrorMessage(err, 'Sign up failed. Please try again.'));
		}
	}

	async function onConfirm() {
		if (!pendingEmail || !pendingUsername) return;
		setError(null);
		setInfo(null);

		if (!code.trim()) {
			setCodeError('Code is required');
			return;
		}
		if (!CODE_PATTERN.test(code.trim())) {
			setCodeError('Enter the 6-digit code');
			return;
		}
		setCodeError(undefined);

		try {
			await confirmSignUp({
				email: pendingEmail,
				username: pendingUsername,
				code: code.trim(),
			}).unwrap();
			router.replace('/login');
		} catch (err: unknown) {
			setError(
				getApiErrorMessage(
					err,
					'Could not confirm your email. Please try again.',
				),
			);
		}
	}

	async function onResend() {
		if (!pendingEmail || !pendingUsername) return;
		setError(null);
		setInfo(null);

		try {
			await resendSignUp({
				email: pendingEmail,
				username: pendingUsername,
			}).unwrap();
			setInfo('A new confirmation code was sent.');
		} catch (err: unknown) {
			setError(
				getApiErrorMessage(
					err,
					'Could not resend the confirmation code. Please try again.',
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
						{pendingEmail ? (
							<>
								<View className="mb-6">
									<Text className="text-2xl font-semibold text-gray-900">
										Confirm your email
									</Text>
									<Text className="mt-1 text-sm text-gray-500">
										We sent a 6-digit code to {pendingEmail}.
									</Text>
								</View>

								<View className="flex flex-col gap-4">
									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											Confirmation code
										</Text>
										<TextInput
											value={code}
											onChangeText={(text) => {
												setCode(text);
												if (error) setError(null);
												if (codeError) setCodeError(undefined);
											}}
											keyboardType="number-pad"
											maxLength={6}
											autoComplete="one-time-code"
											textContentType="oneTimeCode"
											className={`${INPUT_CLASS} tracking-widest`}
										/>
										{codeError ? (
											<Text className="text-sm text-red-600">{codeError}</Text>
										) : null}
									</View>

									{error ? (
										<Text className="text-sm text-red-600">{error}</Text>
									) : null}
									{info ? (
										<Text className="text-sm text-green-700">{info}</Text>
									) : null}

									<TouchableOpacity
										onPress={onConfirm}
										disabled={isConfirming}
										activeOpacity={0.8}
										className={`h-10 w-full items-center justify-center rounded-lg ${
											isConfirming ? 'bg-blue-300' : 'bg-blue-500'
										}`}
									>
										<Text className="text-sm font-medium text-white">
											Confirm
										</Text>
									</TouchableOpacity>

									<TouchableOpacity
										onPress={onResend}
										disabled={isResending || isConfirming}
									>
										<Text
											className={`text-sm ${
												isResending || isConfirming
													? 'text-gray-400'
													: 'text-blue-600'
											}`}
										>
											{isResending
												? 'Sending a new code…'
												: 'Resend confirmation code'}
										</Text>
									</TouchableOpacity>
								</View>
							</>
						) : (
							<>
								<View className="mb-6">
									<Text className="text-2xl font-semibold text-gray-900">
										Sign up
									</Text>
									<Text className="mt-1 text-sm text-gray-500">
										Register your new account.
									</Text>
								</View>

								<View className="flex flex-col gap-4">
									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											Name
										</Text>
										<TextInput
											value={name}
											onChangeText={(text) => {
												setName(text);
												if (error) setError(null);
												if (fieldErrors.name) {
													setFieldErrors((prev) => ({
														...prev,
														name: undefined,
													}));
												}
											}}
											autoComplete="name"
											textContentType="name"
											className={INPUT_CLASS}
										/>
										{fieldErrors.name ? (
											<Text className="text-sm text-red-600">
												{fieldErrors.name}
											</Text>
										) : null}
									</View>

									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											Email
										</Text>
										<TextInput
											value={email}
											onChangeText={(text) => {
												setEmail(text);
												if (error) setError(null);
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
										<Text className="text-sm font-semibold text-gray-900">
											Role
										</Text>
										<View>
											<TouchableOpacity
												onPress={() =>
													setIsRoleDropdownOpen((prev) => !prev)
												}
												activeOpacity={0.8}
												className={`${INPUT_CLASS} flex-row items-center justify-between`}
											>
												<Text
													className={`text-sm ${
														role ? 'text-gray-700' : 'text-gray-400'
													}`}
												>
													{ROLE_OPTIONS.find((o) => o.value === role)?.label ??
														'Select a role'}
												</Text>
												<Text className="text-xs text-gray-500">
													{isRoleDropdownOpen ? '▲' : '▼'}
												</Text>
											</TouchableOpacity>
											{isRoleDropdownOpen ? (
												<View className="mt-1 rounded-lg border border-gray-200 bg-white overflow-hidden">
													{ROLE_OPTIONS.map((option) => {
														const selected = role === option.value;
														return (
															<TouchableOpacity
																key={option.value}
																onPress={() => {
																	setRole(option.value);
																	setIsRoleDropdownOpen(false);
																	if (error) setError(null);
																	if (fieldErrors.role) {
																		setFieldErrors((prev) => ({
																			...prev,
																			role: undefined,
																		}));
																	}
																}}
																className={`px-3 py-2.5 ${
																	selected ? 'bg-blue-50' : 'bg-white'
																}`}
															>
																<Text
																	className={`text-sm ${
																		selected
																			? 'font-semibold text-blue-600'
																			: 'text-gray-700'
																	}`}
																>
																	{option.label}
																</Text>
															</TouchableOpacity>
														);
													})}
												</View>
											) : null}
										</View>
										{fieldErrors.role ? (
											<Text className="text-sm text-red-600">
												{fieldErrors.role}
											</Text>
										) : null}
									</View>

									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											Password
										</Text>
										<TextInput
											value={password}
											onChangeText={(text) => {
												setPassword(text);
												if (error) setError(null);
												if (fieldErrors.password) {
													setFieldErrors((prev) => ({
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
										{fieldErrors.password ? (
											<Text className="text-sm text-red-600">
												{fieldErrors.password}
											</Text>
										) : null}
									</View>

									<View className="flex flex-col gap-2">
										<Text className="text-sm font-semibold text-gray-900">
											Confirm password
										</Text>
										<TextInput
											value={confirmPassword}
											onChangeText={(text) => {
												setConfirmPassword(text);
												if (error) setError(null);
												if (fieldErrors.confirmPassword) {
													setFieldErrors((prev) => ({
														...prev,
														confirmPassword: undefined,
													}));
												}
											}}
											secureTextEntry
											autoCapitalize="none"
											autoComplete="new-password"
											textContentType="newPassword"
											onSubmitEditing={onSubmit}
											className={INPUT_CLASS}
										/>
										{fieldErrors.confirmPassword ? (
											<Text className="text-sm text-red-600">
												{fieldErrors.confirmPassword}
											</Text>
										) : null}
									</View>

									{error ? (
										<Text className="text-sm text-red-600">{error}</Text>
									) : null}

									<TouchableOpacity
										onPress={onSubmit}
										disabled={isSignUpLoading}
										activeOpacity={0.8}
										className={`h-10 w-full items-center justify-center rounded-lg ${
											isSignUpLoading ? 'bg-blue-300' : 'bg-blue-500'
										}`}
									>
										<Text className="text-sm font-medium text-white">
											Register
										</Text>
									</TouchableOpacity>
								</View>

								<View className="mt-6 flex-row justify-center">
									<Text className="text-xs text-gray-500">
										Already have an account? Sign in{' '}
									</Text>
									<TouchableOpacity onPress={() => router.replace('/login')}>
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
