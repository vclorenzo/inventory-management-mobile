import { Card } from '@/components/Cards';
import Filters from '@/components/Filters';
import NoResults from '@/components/NoResults';
import {
	buildProductQueryFromParams,
	ProductFilterRouteParams,
} from '@/components/ProductFilterModal';
import Search from '@/components/Search';
import icons from '@/constants/icons';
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

export default function Explore() {
	const params = useLocalSearchParams<ProductFilterRouteParams>();

	const productQueryParams = useMemo(
		() => buildProductQueryFromParams(params, 20),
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
							<TouchableOpacity
								onPress={() => router.back}
								className="flex flex-row bg-primary-200 rounded-full size-11 items-center justify-center"
							>
								<Image source={icons.backArrow} className="size-5" />
							</TouchableOpacity>
							<Text className="text-base mr-2 text-center font-rubik-medium text-black-300">
								Search for Products
							</Text>
							<Image source={icons.bell} className="w-6 h-6" />
						</View>
						<Search />
						<View className="mt-5">
							<Filters />
							<Text className="text-xl font-rubik-bold text-black-300 mt-5">
								Found {products?.length ?? 0} Products
							</Text>
						</View>
					</View>
				}
			/>
		</SafeAreaView>
	);
}
