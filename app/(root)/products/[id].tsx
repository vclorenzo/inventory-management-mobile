import images from '@/constants/images';
import {
	useAddBookmarkMutation,
	useGetBookmarksQuery,
	useRemoveBookmarkMutation,
} from '@/state/internal/bookmarksApi';
import { useAddCartItemMutation } from '@/state/internal/cartApi';
import { useGetProductByIdQuery } from '@/state/internal/productsApi';
import { getApiErrorMessage, isAuthError } from '@/utils/apiError';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
	ActivityIndicator,
	Alert,
	FlatList,
	Image,
	Linking,
	NativeScrollEvent,
	NativeSyntheticEvent,
	Platform,
	ScrollView,
	Text,
	TouchableOpacity,
	useWindowDimensions,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const formatPeso = (amount: number) => `P${amount.toFixed(2)}`;

const ProductDetails = () => {
	const { id } = useLocalSearchParams<{ id?: string }>();
	const { width: windowWidth, height: windowHeight } = useWindowDimensions();
	const heroHeight = Math.min(Math.round(windowHeight * 0.45), 420);

	const [activeImageIndex, setActiveImageIndex] = useState(0);

	const {
		data: product,
		isLoading,
		isError,
		refetch: refetchProduct,
	} = useGetProductByIdQuery(
		{ id: id ?? '', marketplace: true },
		{ skip: !id },
	);

	const {
		data: bookmarks,
		isSuccess: isBookmarksSuccess,
		isError: isBookmarksError,
		refetch: refetchBookmarks,
	} = useGetBookmarksQuery();
	const [addBookmark, { isLoading: isAddingBookmark }] =
		useAddBookmarkMutation();
	const [removeBookmark, { isLoading: isRemovingBookmark }] =
		useRemoveBookmarkMutation();
	const [addCartItem, { isLoading: isAddingToCart }] =
		useAddCartItemMutation();

	const existingBookmark = useMemo(
		() =>
			bookmarks?.marketplace?.find(
				(entry) => entry.item.productId === product?.productId,
			),
		[bookmarks, product?.productId],
	);

	const productImages = useMemo(() => {
		const valid = (product?.images ?? []).filter(
			(src) => typeof src === 'string' && src.trim().length > 0,
		);
		return valid;
	}, [product?.images]);

	const bookmarkCount = product?.bookmarkCount ?? 0;
	const isBookmarkBusy = isAddingBookmark || isRemovingBookmark;
	const isBookmarkDisabled =
		isBookmarkBusy || (!isBookmarksSuccess && !isBookmarksError);

	const handleToggleBookmark = async () => {
		if (!product || isBookmarkDisabled) return;
		if (isBookmarksError) {
			Alert.alert('Bookmark', 'Could not load bookmarks.', [
				{ text: 'Cancel', style: 'cancel' },
				{
					text: 'Retry',
					onPress: () => {
						void refetchBookmarks();
					},
				},
			]);
			return;
		}
		if (!isBookmarksSuccess) return;
		try {
			if (existingBookmark) {
				await removeBookmark(existingBookmark.bookmarkId).unwrap();
			} else {
				await addBookmark({
					itemId: product.productId,
					listingType: 'Marketplace',
				}).unwrap();
			}
		} catch (err: unknown) {
			Alert.alert(
				'Bookmark',
				isAuthError(err)
					? 'Please sign in to bookmark products.'
					: getApiErrorMessage(
							err,
							'Unable to update bookmark. Please check your connection and try again.',
						),
			);
		}
	};

	const handleAddToCart = async () => {
		if (!product || product.stockQuantity <= 0 || isAddingToCart) return;
		try {
			await addCartItem({
				productId: product.productId,
				quantity: 1,
			}).unwrap();
			Alert.alert('Cart', `${product.name} added to your cart.`);
		} catch (err: unknown) {
			Alert.alert(
				'Cart',
				isAuthError(err)
					? 'Please sign in to add items to your cart.'
					: getApiErrorMessage(
							err,
							'Unable to add item to cart. Please check your connection and try again.',
						),
			);
		}
	};

	const handleBack = () => {
		if (router.canGoBack()) {
			router.back();
		} else {
			router.replace('/');
		}
	};

	const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
		const index = Math.round(e.nativeEvent.contentOffset.x / windowWidth);
		setActiveImageIndex(index);
	};

	if (isLoading) {
		return (
			<SafeAreaView className="flex-1 bg-white items-center justify-center">
				<ActivityIndicator size="large" className="text-primary-300" />
			</SafeAreaView>
		);
	}

	if (isError || !product) {
		return (
			<SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
				<Text className="text-lg font-rubik-bold text-black-300 mb-3">
					{isError ? 'Could not load product' : 'Product not found'}
				</Text>
				<View className="flex flex-row items-center gap-3">
					{isError ? (
						<TouchableOpacity
							onPress={() => {
								void refetchProduct();
							}}
							className="bg-primary-300 px-6 py-3 rounded-full"
						>
							<Text className="text-white font-rubik-bold">Retry</Text>
						</TouchableOpacity>
					) : null}
					<TouchableOpacity
						onPress={handleBack}
						className="bg-primary-300 px-6 py-3 rounded-full"
					>
						<Text className="text-white font-rubik-bold">Go Back</Text>
					</TouchableOpacity>
				</View>
			</SafeAreaView>
		);
	}

	const hasGettingThis =
		Boolean(product.shippingDetails?.trim()) ||
		(product.meetupLocations?.length ?? 0) > 0;

	return (
		<View className="flex-1 bg-white">
			<ScrollView
				showsVerticalScrollIndicator={false}
				contentContainerClassName="pb-32 bg-white"
			>
				{/* Hero Image Carousel */}
				<View
					className="relative w-full bg-white border-b border-black-100/10"
					style={{ height: heroHeight }}
				>
					{productImages.length > 0 ? (
						<FlatList
							data={productImages}
							horizontal
							pagingEnabled
							showsHorizontalScrollIndicator={false}
							onMomentumScrollEnd={handleScrollEnd}
							keyExtractor={(uri, index) => `${uri}-${index}`}
							renderItem={({ item: uri }) => (
								<View
									style={{ width: windowWidth, height: heroHeight }}
									className="bg-white items-center justify-center"
								>
									<Image
										source={{ uri }}
										style={{ width: '100%', height: '100%' }}
										resizeMode="contain"
									/>
								</View>
							)}
						/>
					) : (
						<Image
							source={images.noImageAvailable}
							style={{ width: '100%', height: '100%' }}
							resizeMode="contain"
						/>
					)}

					{productImages.length > 1 ? (
						<View className="absolute bottom-3 inset-x-0 flex flex-row items-center justify-center gap-1.5">
							{productImages.map((_, index) => (
								<View
									key={index}
									className={`h-2 rounded-full ${
										index === activeImageIndex
											? 'w-5 bg-primary-300'
											: 'w-2 bg-black-100/40'
									}`}
								/>
							))}
						</View>
					) : null}

					<View
						className="z-50 absolute inset-x-5 flex flex-row items-center justify-between"
						style={{ top: Platform.OS === 'ios' ? 56 : 16 }}
					>
						<TouchableOpacity
							onPress={handleBack}
							className="bg-white/90 rounded-full size-11 items-center justify-center shadow-sm"
						>
							<Ionicons name="arrow-back" size={22} color="#191D31" />
						</TouchableOpacity>
					</View>
				</View>

				{/* Product Info */}
				<View className="px-5 pt-5">
					<View className="flex flex-row items-center justify-between gap-3">
						<Text className="flex-1 text-2xl font-rubik-extrabold text-black-300">
							{product.name}
						</Text>
						{product.rating ? (
							<View className="flex flex-row items-center bg-primary-100 px-3 py-1.5 rounded-full gap-1">
								<Ionicons name="star" size={14} color="#F59E0B" />
								<Text className="text-xs font-rubik-bold text-primary-300">
									{product.rating}
									{product.reviewCount
										? ` (${product.reviewCount})`
										: ''}
								</Text>
							</View>
						) : null}
					</View>

					<Text className="text-2xl font-rubik-bold text-primary-300 mt-1">
						{formatPeso(product.price)}
					</Text>

					{/* Metadata Rows */}
					<View className="mt-4 gap-3">
						<View className="flex flex-row items-center gap-3">
							<Ionicons name="bookmark-outline" size={18} color="#666876" />
							<Text className="text-sm font-rubik-medium text-primary-300">
								{bookmarkCount} {bookmarkCount === 1 ? 'Bookmark' : 'Bookmarks'}
							</Text>
						</View>

						{product.condition ? (
							<View className="flex flex-row items-center gap-3">
								<Ionicons name="sparkles-outline" size={18} color="#666876" />
								<Text className="text-sm font-rubik text-black-300">
									{product.condition}
								</Text>
							</View>
						) : null}

						{product.productCategory ? (
							<View className="flex flex-row items-center gap-3">
								<Ionicons name="list-outline" size={18} color="#666876" />
								<Text className="text-sm font-rubik text-black-300">
									In{' '}
									<Text className="font-rubik-medium text-primary-300">
										{product.productCategory}
									</Text>
								</Text>
							</View>
						) : null}

						<View className="flex flex-row items-center gap-3">
							<Ionicons name="cube-outline" size={18} color="#666876" />
							<Text className="text-sm font-rubik text-black-300">
								Stock: {product.stockQuantity}
							</Text>
						</View>
					</View>

					{/* Description */}
					{product.description?.trim() ? (
						<View className="mt-5 pt-5 border-t border-black-100/10 flex flex-row items-start gap-3">
							<Ionicons
								name="document-text-outline"
								size={18}
								color="#666876"
								style={{ marginTop: 2 }}
							/>
							<Text className="flex-1 text-base font-rubik text-black-300 leading-6">
								{product.description}
							</Text>
						</View>
					) : null}

					{/* Product Details (Brand, Payment Methods) */}
					{product.brand || (product.paymentMethods?.length ?? 0) > 0 ? (
						<View className="mt-6 pt-5 border-t border-black-100/10 gap-4">
							{product.brand ? (
								<View>
									<Text className="text-xs font-rubik text-black-100">
										Brand
									</Text>
									<Text className="text-base font-rubik-medium text-black-300 mt-0.5">
										{product.brand}
									</Text>
								</View>
							) : null}

							{(product.paymentMethods?.length ?? 0) > 0 ? (
								<View>
									<Text className="text-xs font-rubik text-black-100">
										Payment Methods
									</Text>
									<Text className="text-base font-rubik-medium text-black-300 mt-0.5">
										{product.paymentMethods.join(', ')}
									</Text>
								</View>
							) : null}
						</View>
					) : null}

					{/* Getting This (Shipping & Meetup Locations) */}
					{hasGettingThis ? (
						<View className="mt-6 pt-5 border-t border-black-100/10">
							<Text className="text-lg font-rubik-bold text-black-300">
								Getting this
							</Text>

							{product.shippingDetails?.trim() ? (
								<View className="flex flex-row items-start gap-3 mt-4">
									<Ionicons
										name="car-outline"
										size={20}
										color="#666876"
										style={{ marginTop: 2 }}
									/>
									<View className="flex-1">
										<Text className="text-sm font-rubik-medium text-black-300">
											Delivery
										</Text>
										<Text className="text-sm font-rubik text-black-200 mt-0.5">
											{product.shippingDetails}
										</Text>
									</View>
								</View>
							) : null}

							{(product.meetupLocations?.length ?? 0) > 0 ? (
								<View className="mt-4 gap-3">
									{product.meetupLocations.map((loc, index) => (
										<View
											key={`${loc.name}-${index}`}
											className="flex flex-row items-start gap-3"
										>
											<Ionicons
												name="location-outline"
												size={20}
												color="#666876"
												style={{ marginTop: 2 }}
											/>
											<View className="flex-1">
												<Text className="text-sm font-rubik-medium text-black-300">
													{loc.name}
												</Text>
												{loc.address ? (
													<Text className="text-sm font-rubik text-black-200 mt-0.5">
														{loc.address}
													</Text>
												) : null}
												{loc.mapLink ? (
													<TouchableOpacity
														onPress={() => Linking.openURL(loc.mapLink)}
														className="mt-1"
													>
														<Text className="text-xs font-rubik-medium text-primary-300">
															Open in Maps
														</Text>
													</TouchableOpacity>
												) : null}
											</View>
										</View>
									))}
								</View>
							) : null}
						</View>
					) : null}
				</View>
			</ScrollView>

			{/* Sticky Bottom Bar */}
			<View className="absolute bottom-0 inset-x-0 bg-white border-t border-black-100/10 px-5 py-4 flex flex-row items-center gap-4">
				<TouchableOpacity
					onPress={handleToggleBookmark}
					disabled={isBookmarkDisabled}
					className="flex flex-row items-center gap-1.5 px-3 py-2.5 rounded-lg border border-black-100/20"
				>
					<Ionicons
						name={existingBookmark ? 'bookmark' : 'bookmark-outline'}
						size={22}
						color={existingBookmark ? '#0061FF' : '#191D31'}
					/>
					<Text className="text-base font-rubik-bold text-black-300">
						{bookmarkCount}
					</Text>
				</TouchableOpacity>

				<TouchableOpacity
					onPress={handleAddToCart}
					disabled={product.stockQuantity <= 0 || isAddingToCart}
					className={`flex-1 flex flex-row items-center justify-center py-3.5 rounded-lg ${
						product.stockQuantity <= 0 ? 'bg-black-100/30' : 'bg-primary-300'
					}`}
				>
					<Text className="text-white text-base font-rubik-bold">
						{product.stockQuantity <= 0
							? 'Out of Stock'
							: isAddingToCart
								? 'Adding...'
								: 'Add to Cart'}
					</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

export default ProductDetails;
