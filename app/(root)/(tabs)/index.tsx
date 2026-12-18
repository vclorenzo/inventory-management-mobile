import { Card, FeaturedCard } from '@/components/Cards';
import Filters from '@/components/Filters';
import NoResults from '@/components/NoResults';
import Search from '@/components/Search';
import icons from '@/constants/icons';
import { getLatestProperties, getProperties } from '@/lib/api';
import { useGlobalContext } from '@/lib/global-provider';
import { useFetch } from '@/lib/useFetch';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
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
	const params = useLocalSearchParams<{ query?: string; filter?: string }>();

	const { data: latestProperties, loading: lastestPropertiesLoading } =
		useFetch({
			fn: getLatestProperties,
		});

	const {
		data: properties,
		loading,
		refetch,
	} = useFetch({
		fn: getProperties,
		params: { filter: params.filter!, query: params.query!, limit: 6 },
		skip: true,
	});

	useEffect(() => {
		refetch({ filter: params.filter!, query: params.query!, limit: 6 });
	}, [params.filter, params.query]);

	const dummyArray = [];

	const handleCardPress = (id: string) => {
		router.push(`/properties/${id}`);
	};

	return (
		<SafeAreaView className="bg-white h-full">
			<FlatList
				data={properties}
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
					<Card item={item} onPress={() => handleCardPress(item.$id)} />
				)}
				keyExtractor={(item) => item.$id}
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
							{lastestPropertiesLoading ? (
								<ActivityIndicator
									size={'large'}
									className="text-primary-300"
								/>
							) : !latestProperties || latestProperties.length === 0 ? (
								<NoResults />
							) : (
								<FlatList
									data={latestProperties}
									renderItem={({ item }) => (
										<FeaturedCard
											item={item}
											onPress={() => handleCardPress(item.$id)}
										/>
									)}
									keyExtractor={(item) => item.$id}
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
