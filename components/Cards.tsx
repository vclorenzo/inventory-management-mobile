import icons from '@/constants/icons';
import images from '@/constants/images';
import {
	useAddBookmarkMutation,
	useGetBookmarksQuery,
	useRemoveBookmarkMutation,
} from '@/state/internal/bookmarksApi';
import { Product } from '@/types/pages/Products';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
	Alert,
	GestureResponderEvent,
	Image,
	Text,
	TouchableOpacity,
	View,
} from 'react-native';

type Props = {
	item: Product;
	onPress?: () => void;
};

const formatPeso = (amount: number) => `P${amount.toFixed(2)}`;

const getPrimaryImage = (productImages?: string[]) =>
	productImages?.find((src) => src && src.trim()) ?? null;

const BookmarkButton = ({
	product,
	variant,
}: {
	product: Product;
	variant: 'light' | 'dark';
}) => {
	const { data: bookmarks } = useGetBookmarksQuery();
	const [addBookmark, { isLoading: isAdding }] = useAddBookmarkMutation();
	const [removeBookmark, { isLoading: isRemoving }] =
		useRemoveBookmarkMutation();

	const existingBookmark = bookmarks?.marketplace?.find(
		(entry) => entry.item.productId === product.productId,
	);
	const isBusy = isAdding || isRemoving;
	const count = product.bookmarkCount ?? 0;

	const handlePress = async (e: GestureResponderEvent) => {
		e.stopPropagation();
		if (isBusy) return;
		try {
			if (existingBookmark) {
				await removeBookmark(existingBookmark.bookmarkId).unwrap();
			} else {
				await addBookmark({
					itemId: product.productId,
					listingType: 'Marketplace',
				}).unwrap();
			}
		} catch {
			Alert.alert('Bookmark', 'Please sign in to bookmark products.');
		}
	};

	const iconColor = existingBookmark
		? '#0061FF'
		: variant === 'light'
			? '#ffffff'
			: '#191d31';

	return (
		<TouchableOpacity
			onPress={handlePress}
			disabled={isBusy}
			className="flex flex-row items-center gap-1 py-1 px-1.5"
		>
			<Ionicons
				name={existingBookmark ? 'bookmark' : 'bookmark-outline'}
				size={20}
				color={iconColor}
			/>
			<Text
				className={`text-xs font-rubik-bold ${
					variant === 'light' ? 'text-white' : 'text-black-300'
				}`}
			>
				{count}
			</Text>
		</TouchableOpacity>
	);
};

export const FeaturedCard = ({ item, onPress }: Props) => {
	const imageUri = getPrimaryImage(item.images);

	return (
		<TouchableOpacity
			onPress={onPress}
			className="flex flex-col items-start w-60 h-80 rounded-2xl overflow-hidden bg-white relative"
		>
			<Image
				source={imageUri ? { uri: imageUri } : images.noImageAvailable}
				style={{ width: '100%', height: '100%' }}
				resizeMode="contain"
			/>
			<Image
				source={images.cardGradient}
				style={{
					position: 'absolute',
					bottom: 0,
					left: 0,
					width: '100%',
					height: '100%',
				}}
				resizeMode="cover"
			/>
			{item.rating ? (
				<View className="flex flex-row items-center bg-white/90 px-3 py-1.5 rounded-full absolute top-5 right-5">
					<Image source={icons.star} className="size-3.5" />
					<Text className="text-xs font-rubik-bold text-primary-300 ml-1">
						{item.rating}
					</Text>
				</View>
			) : null}
			<View className="flex flex-col items-start absolute bottom-5 inset-x-5">
				<Text
					className="text-xl font-rubik-extrabold text-white"
					numberOfLines={1}
				>
					{item.name}
				</Text>
				<Text className="text-base font-rubik text-white">
					Stock: {item.stockQuantity}
				</Text>
				<View className="flex flex-row items-center justify-between w-full">
					<Text className="text-xl font-rubik-extrabold text-white">
						{formatPeso(item.price)}
					</Text>
					<BookmarkButton product={item} variant="light" />
				</View>
			</View>
		</TouchableOpacity>
	);
};

export const Card = ({ item, onPress }: Props) => {
	const imageUri = getPrimaryImage(item.images);

	return (
		<TouchableOpacity
			onPress={onPress}
			className="flex-1 w-full mt-4 px-3 py-4 rounded-lg bg-white shadow-lg shadow-black-100/70 relative"
		>
			{item.rating ? (
				<View className="flex flex-row items-center absolute px-2 top-5 right-5 bg-white/90 p-1 rounded-full z-50">
					<Image source={icons.star} className="size-2.5" />
					<Text className="text-xs font-rubik-bold text-primary-300 ml-0.5">
						{item.rating}
					</Text>
				</View>
			) : null}
			<View className="w-full h-40 rounded-lg bg-white overflow-hidden">
				<Image
					source={imageUri ? { uri: imageUri } : images.noImageAvailable}
					style={{ width: '100%', height: '100%' }}
					resizeMode="contain"
				/>
			</View>
			<View className="flex flex-col mt-2">
				<Text
					className="text-base font-rubik-bold text-black-300"
					numberOfLines={1}
				>
					{item.name}
				</Text>
				<Text className="text-xs font-rubik text-black-100">
					Stock: {item.stockQuantity}
				</Text>
				<View className="flex flex-row items-center justify-between mt-2">
					<Text className="text-base font-rubik-bold text-primary-300">
						{formatPeso(item.price)}
					</Text>
					<BookmarkButton product={item} variant="dark" />
				</View>
			</View>
		</TouchableOpacity>
	);
};
