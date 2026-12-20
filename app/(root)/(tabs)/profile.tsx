import { settings } from '@/constants/data';
import icons from '@/constants/icons';
import { useGlobalContext } from '@/lib/global-provider';
import { api } from '@/state/api';
import { useSignOutMutation } from '@/state/internal/authApi';
import { useAppDispatch } from '@/state/redux';
import { useRouter } from 'expo-router';
import React from 'react';
import {
	Alert,
	Image,
	ImageSourcePropType,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SettingsItemsProps {
	icon: ImageSourcePropType;
	title: string;
	onPress?: () => void;
	textStyle?: string;
	showArrow?: boolean;
}

const SettingsItem = ({
	icon,
	title,
	onPress,
	textStyle,
	showArrow = true,
}: SettingsItemsProps) => (
	<TouchableOpacity
		onPress={onPress}
		className="flex flex-row items-center justify-between py-3"
	>
		<View className="flex flex-row items-center gap-3">
			<Image source={icon} className="size-6" />
			<Text className={`text-lg font-rubik-medium text-black-300 ${textStyle}`}>
				{title}
			</Text>
		</View>
		{showArrow && <Image source={icons.rightArrow} className="size-5" />}
	</TouchableOpacity>
);

const Profile = () => {
	const { user } = useGlobalContext();
	const router = useRouter();
	const dispatch = useAppDispatch();
	const [signOut] = useSignOutMutation();

	const handleLogout = async () => {
		try {
			await signOut().unwrap();
			dispatch(api.util.resetApiState());
			router.replace('/login');
		} catch {
			Alert.alert('Error', 'An error occurred while logging out');
		}
	};

	return (
		<SafeAreaView className="h-full bg-white">
			<ScrollView
				showsVerticalScrollIndicator={false}
				contentContainerClassName="pb-32 px-7"
			>
				<View className="flex flex-row items-center justify-between mr-5">
					<Text className="text-xl font-rubik-bold">Profile</Text>
					<Image source={icons.bell} className="size-5" />
				</View>
				<View className="flex-row justify-center flex mt-5">
					<View className="flex flex-col items-center relative mt-5">
						<Image
							source={{ uri: user?.avatar }}
							className="size-44 relative rounded-full"
						/>
						<TouchableOpacity className="absolute bottom-11 right-2">
							<Image source={icons.edit} className="size-9" />
						</TouchableOpacity>
						<Text className="text-2xl font-rubik-bold mt-2">{user?.name}</Text>
					</View>
				</View>
				<View className="flex flex-col mt-10">
					<SettingsItem icon={icons.calendar} title="My Bookings" />
					<SettingsItem icon={icons.wallet} title="Payments" />
				</View>
				<View className="flex flex-col mt-5 border-t pt-5 border-primary-200">
					{settings.slice(2).map((item, index) => (
						<SettingsItem key={index} {...item} />
					))}
				</View>
				<View className="flex flex-col mt-5 border-t pt-5 border-primary-200">
					<SettingsItem
						icon={icons.logout}
						title="Logout"
						textStyle="text-danger"
						showArrow={false}
						onPress={handleLogout}
					/>
				</View>
			</ScrollView>
		</SafeAreaView>
	);
};

export default Profile;
