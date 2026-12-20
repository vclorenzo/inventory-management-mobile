import { Card, FeaturedCard } from '@/components/Cards';
import Filters from '@/components/Filters';
import NoResults from '@/components/NoResults';
import {
	buildProductQueryFromParams,
	ProductFilterRouteParams,
} from '@/components/ProductFilterModal';
import Search from '@/components/Search';
import icons from '@/constants/icons';
import { useGlobalContext } from '@/lib/global-provider';
import { useGetProductsQuery } from '@/state/internal/productsApi';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import {
	ActivityIndicator,
	FlatList,
	Image,
	Text,
	TouchableOpacity,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Index() {
	const { user } = useGlobalContext();
	const params = useLocalSearchParams<ProductFilterRouteParams>();

	const { data: featuredProducts, isLoading: featuredLoading } =
		useGetProductsQuery({
			marketplace: true,
			limit: 5,
		});

	const productQueryParams = useMemo(
		() => buildProductQueryFromParams(params, 6),
		[
			params.query,
			params.filter,
			params.sort,
			params.condition,
			params.category,
			params.brand,
			params.minPrice,
			params.maxPrice,
		],
	);

	const { data: products, isLoading: loading } =
		useGetProductsQuery(productQueryParams);

	const handleCardPress = (id: string) => {
		router.push({ pathname: '/products/[id]', params: { id } });
	};

	return (
		<SafeAreaView className="bg-white h-full">
			<FlatList
				data={products}
				ListEmptyComponent={
					loading ? (
						<ActivityIndicator
							size={'large'}
							className="text-primary-300 mt-5"
						/>
					) : (
						<NoResults />
					)
				}
				renderItem={({ item }) => (
					<Card item={item} onPress={() => handleCardPress(item.productId)} />
				)}
				keyExtractor={(item) => item.productId}
				numColumns={2}
				contentContainerClassName="pb-32"
				columnWrapperClassName="flex gap-5 px-5"
				ListHeaderComponent={
					<View className="px-5">
						<View className="flex flex-row items-center justify-between mt-5">
							<View className="flex flex-row items-center">
								<Image
									source={{ uri: user?.avatar }}
									className="size-12 rounded-full"
								/>
								<View className="flex flex-col items-start ml-2 justify-center">
									<Text className="text-xs font-rubik text-black-100">
										Good Morning
									</Text>
									<Text className="text-base font-rubik-medium text-black-300">
										{user?.name}
									</Text>
								</View>
							</View>
							<Image source={icons.bell} className="size-6" />
						</View>
						<Search />
						<View className="my-5">
							<View className="flex flex-row items-center justify-between">
								<Text className="text-xl font-rubik-bold text-black-300">
									Featured
								</Text>
								<TouchableOpacity>
									<Text className="text-base font-rubik-bold text-primary-300">
										See All
									</Text>
								</TouchableOpacity>
							</View>
							{featuredLoading ? (
								<ActivityIndicator
									size={'large'}
									className="text-primary-300"
								/>
							) : !featuredProducts || featuredProducts.length === 0 ? (
								<NoResults />
							) : (
								<FlatList
									data={featuredProducts}
									renderItem={({ item }) => (
										<FeaturedCard
											item={item}
											onPress={() => handleCardPress(item.productId)}
										/>
									)}
									keyExtractor={(item) => item.productId}
									horizontal
									bounces={false}
									showsHorizontalScrollIndicator={false}
									contentContainerClassName="fle gap-5 mt-5"
								/>
							)}
						</View>
						<View className="flex flex-row items-center justify-between">
							<Text className="text-xl font-rubik-bold text-black-300">
								Our Recommendation
							</Text>
							<TouchableOpacity>
								<Text className="text-base font-rubik-bold text-primary-300">
									See All
								</Text>
							</TouchableOpacity>
						</View>
						<Filters />
					</View>
				}
			/>
		</SafeAreaView>
	);
}
