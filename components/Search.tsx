import ProductFilterModal, {
	countActiveFilters,
	parseProductFilterParams,
	ProductFilterRouteParams,
	ProductFilterState,
} from '@/components/ProductFilterModal';
import icons from '@/constants/icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useDebouncedCallback } from 'use-debounce';

const Search = () => {
	const params = useLocalSearchParams<ProductFilterRouteParams>();
	const [search, setSearch] = useState(params.query ?? '');
	const [filterModalVisible, setFilterModalVisible] = useState(false);

	const currentFilters = useMemo(
		() => parseProductFilterParams(params),
		[
			params.filter,
			params.sort,
			params.condition,
			params.category,
			params.brand,
			params.minPrice,
			params.maxPrice,
		],
	);

	const activeFilterCount = countActiveFilters(currentFilters);
	const hasActiveFilters = activeFilterCount > 0;

	const debouncedSearch = useDebouncedCallback((text: string) => {
		router.setParams({ query: text });
	}, 500);

	const handleSearch = (text: string) => {
		setSearch(text);
		debouncedSearch(text);
	};

	const handleApplyFilters = (next: ProductFilterState) => {
		router.setParams({
			filter: '',
			sort: next.sort !== 'recent' ? next.sort : '',
			condition: next.conditions.join(','),
			category: next.categories.join(','),
			brand: next.brands.join(','),
			minPrice: next.minPrice.trim(),
			maxPrice: next.maxPrice.trim(),
		});
	};

	return (
		<>
			<View className="flex flex-row items-center justify-between w-full px-4 rounded-lg bg-accent-100 border border-primary-100 mt-5 py-2">
				<View className="flex-1 flex flex-row items-center justify-start z-50">
					<Image source={icons.search} className="size-5" />
					<TextInput
						value={search}
						onChangeText={handleSearch}
						placeholder="Search for anything"
						className="text-sm font-rubik text-black-300 ml-2 flex-1"
					/>
				</View>
				<TouchableOpacity
					onPress={() => setFilterModalVisible(true)}
					className={`relative p-1.5 rounded-lg ${
						hasActiveFilters
							? 'bg-primary-300/15 border border-primary-300'
							: ''
					}`}
				>
					<Image
						source={icons.filter}
						className="size-5"
						tintColor={hasActiveFilters ? '#0061FF' : undefined}
					/>
					{hasActiveFilters ? (
						<View className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary-300 items-center justify-center">
							<Text className="text-[10px] font-rubik-bold text-white">
								{activeFilterCount}
							</Text>
						</View>
					) : null}
				</TouchableOpacity>
			</View>

			<ProductFilterModal
				visible={filterModalVisible}
				initialFilters={currentFilters}
				onClose={() => setFilterModalVisible(false)}
				onApply={handleApplyFilters}
			/>
		</>
	);
};

export default Search;
