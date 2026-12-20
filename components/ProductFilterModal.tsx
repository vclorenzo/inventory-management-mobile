import {
	ProductQueryParams,
	useGetProductsQuery,
} from '@/state/internal/productsApi';
import { Product } from '@/types/pages/Products';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
	ActivityIndicator,
	Modal,
	ScrollView,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export type SortPreset = 'recent' | 'price_high' | 'price_low';

export interface ProductFilterState {
	sort: SortPreset;
	conditions: string[];
	categories: string[];
	brands: string[];
	minPrice: string;
	maxPrice: string;
}

export type ProductFilterRouteParams = {
	query?: string;
	filter?: string;
	sort?: string;
	condition?: string;
	category?: string;
	brand?: string;
	minPrice?: string;
	maxPrice?: string;
};

const SORT_OPTIONS: { label: string; value: SortPreset }[] = [
	{ label: 'Recent', value: 'recent' },
	{ label: 'Price — High to Low', value: 'price_high' },
	{ label: 'Price — Low to High', value: 'price_low' },
];

export const DEFAULT_PRODUCT_FILTERS: ProductFilterState = {
	sort: 'recent',
	conditions: [],
	categories: [],
	brands: [],
	minPrice: '',
	maxPrice: '',
};

function parseCsvParam(value?: string): string[] {
	if (!value) return [];
	return Array.from(
		new Set(
			value
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean),
		),
	);
}

function normFilterList(values: string[]): string[] {
	return Array.from(new Set(values.map((s) => s.trim()).filter(Boolean)));
}

function toggleString(list: string[], value: string): string[] {
	return list.includes(value)
		? list.filter((v) => v !== value)
		: [...list, value];
}

export function parseProductFilterParams(
	params: ProductFilterRouteParams,
): ProductFilterState {
	const sort: SortPreset =
		params.sort === 'price_high' || params.sort === 'price_low'
			? params.sort
			: 'recent';
	const quickCategory =
		params.filter && params.filter !== 'All' ? [params.filter] : [];
	const categories = normFilterList([
		...parseCsvParam(params.category),
		...quickCategory,
	]);

	return {
		sort,
		conditions: parseCsvParam(params.condition),
		categories,
		brands: parseCsvParam(params.brand),
		minPrice: params.minPrice?.trim() ?? '',
		maxPrice: params.maxPrice?.trim() ?? '',
	};
}

export function countActiveFilters(filters: ProductFilterState): number {
	let count = 0;
	if (filters.sort !== 'recent') count += 1;
	if (filters.conditions.length > 0) count += 1;
	if (filters.categories.length > 0) count += 1;
	if (filters.brands.length > 0) count += 1;
	if (filters.minPrice.trim() || filters.maxPrice.trim()) count += 1;
	return count;
}

export function buildProductQueryFromParams(
	params: ProductFilterRouteParams,
	limit?: number,
): ProductQueryParams {
	const filters = parseProductFilterParams(params);
	const sortBy: ProductQueryParams['sortBy'] =
		filters.sort === 'recent' ? 'relevance' : 'price';
	const sortOrder: ProductQueryParams['sortOrder'] =
		filters.sort === 'price_low' ? 'asc' : 'desc';

	const categories = normFilterList(filters.categories);
	const brands = normFilterList(filters.brands);
	const conditions = normFilterList(filters.conditions);

	const query: ProductQueryParams = {
		marketplace: true,
		search: params.query?.trim() || undefined,
		category: categories.length ? categories : undefined,
		brand: brands.length ? brands : undefined,
		condition: conditions.length ? conditions : undefined,
		sortBy,
		sortOrder,
		limit,
	};

	if (filters.minPrice.trim()) {
		const parsed = Number(filters.minPrice);
		if (!Number.isNaN(parsed)) query.minPrice = parsed;
	}

	if (filters.maxPrice.trim()) {
		const parsed = Number(filters.maxPrice);
		if (!Number.isNaN(parsed)) query.maxPrice = parsed;
	}

	return query;
}

type FacetField = 'condition' | 'productCategory' | 'brand';

function uniqueSortedFromProducts(
	products: Product[],
	selectedValues: string[],
	field: FacetField,
): string[] {
	const set = new Set<string>();
	for (const s of selectedValues) {
		const t = s.trim();
		if (t) set.add(t);
	}
	for (const p of products) {
		const t = p[field]?.trim();
		if (t) set.add(t);
	}
	return Array.from(set).sort((a, b) =>
		a.localeCompare(b, undefined, { sensitivity: 'base' }),
	);
}

function useAccumulatedFacetOptions(
	products: Product[],
	selectedValues: string[],
	field: FacetField,
): string[] {
	const knownRef = useRef<string[]>([]);
	return useMemo(() => {
		const next = uniqueSortedFromProducts(
			products,
			[...knownRef.current, ...selectedValues],
			field,
		);
		knownRef.current = next;
		return next;
	}, [products, selectedValues, field]);
}

type CheckboxSectionProps = {
	title: string;
	options: string[];
	selected: string[];
	onChange: (next: string[]) => void;
	emptyHint: string;
	isLoading?: boolean;
	isError?: boolean;
	onRetry?: () => void;
};

const CheckboxSection = ({
	title,
	options,
	selected,
	onChange,
	emptyHint,
	isLoading = false,
	isError = false,
	onRetry,
}: CheckboxSectionProps) => {
	const allSelected =
		options.length > 0 && options.every((v) => selected.includes(v));
	const hasAnySelected = options.some((v) => selected.includes(v));

	return (
		<View className="mt-6">
			<View className="flex flex-row items-center justify-between">
				<Text className="text-xs font-rubik-bold uppercase tracking-wider text-black-200">
					{title}
				</Text>
				{options.length > 0 ? (
					<View className="flex flex-row items-center gap-4">
						<TouchableOpacity
							disabled={allSelected}
							onPress={() => onChange(normFilterList([...selected, ...options]))}
						>
							<Text
								className={`text-xs font-rubik-medium ${
									allSelected ? 'text-black-100/50' : 'text-primary-300'
								}`}
							>
								All
							</Text>
						</TouchableOpacity>
						<TouchableOpacity
							disabled={!hasAnySelected}
							onPress={() =>
								onChange(selected.filter((v) => !options.includes(v)))
							}
						>
							<Text
								className={`text-xs font-rubik-medium ${
									!hasAnySelected ? 'text-black-100/50' : 'text-primary-300'
								}`}
							>
								Clear
							</Text>
						</TouchableOpacity>
					</View>
				) : null}
			</View>

			<View className="mt-2.5 rounded-xl border border-black-100/15 bg-white p-3 gap-2.5">
				{options.length === 0 ? (
					isLoading ? (
						<View className="flex flex-row items-center gap-2 py-1">
							<ActivityIndicator size="small" color="#0061FF" />
							<Text className="text-xs font-rubik text-black-100">
								Loading options…
							</Text>
						</View>
					) : isError ? (
						<View className="flex flex-row items-center justify-between gap-2 py-1">
							<Text className="text-xs font-rubik text-red-600 flex-1">
								Could not load filter options.
							</Text>
							{onRetry ? (
								<TouchableOpacity onPress={onRetry}>
									<Text className="text-xs font-rubik-medium text-primary-300">
										Retry
									</Text>
								</TouchableOpacity>
							) : null}
						</View>
					) : (
						<Text className="text-xs font-rubik text-black-100">
							{emptyHint}
						</Text>
					)
				) : (
					options.map((value) => {
						const checked = selected.includes(value);
						return (
							<TouchableOpacity
								key={value}
								onPress={() => onChange(toggleString(selected, value))}
								className="flex flex-row items-center gap-3 py-1"
							>
								<Ionicons
									name={checked ? 'checkbox' : 'square-outline'}
									size={20}
									color={checked ? '#0061FF' : '#8C8E98'}
								/>
								<Text className="text-sm font-rubik text-black-300">
									{value}
								</Text>
							</TouchableOpacity>
						);
					})
				)}
			</View>
		</View>
	);
};

type Props = {
	visible: boolean;
	initialFilters: ProductFilterState;
	onClose: () => void;
	onApply: (next: ProductFilterState) => void;
};

const ProductFilterModal = ({
	visible,
	initialFilters,
	onClose,
	onApply,
}: Props) => {
	const [draft, setDraft] = useState<ProductFilterState>(initialFilters);

	useEffect(() => {
		if (visible) {
			setDraft(initialFilters);
		}
	}, [visible, initialFilters]);

	const {
		data: marketplaceProducts,
		isLoading: isProductsLoading,
		isError: isProductsError,
		refetch: refetchProducts,
	} = useGetProductsQuery(
		{ marketplace: true },
		{ skip: !visible },
	);

	const products = marketplaceProducts ?? [];
	const hasCachedProducts = marketplaceProducts !== undefined;
	const isFacetLoading = isProductsLoading && !hasCachedProducts;
	const isFacetError = isProductsError && !hasCachedProducts;
	const handleRetryProducts = () => {
		void refetchProducts();
	};

	const conditionOptions = useAccumulatedFacetOptions(
		products,
		draft.conditions,
		'condition',
	);
	const categoryOptions = useAccumulatedFacetOptions(
		products,
		draft.categories,
		'productCategory',
	);
	const brandOptions = useAccumulatedFacetOptions(
		products,
		draft.brands,
		'brand',
	);

	const handleReset = () => {
		setDraft(DEFAULT_PRODUCT_FILTERS);
	};

	const handleApply = () => {
		onApply(draft);
		onClose();
	};

	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="fullScreen"
			onRequestClose={onClose}
		>
			<SafeAreaView className="flex-1 bg-white">
				{/* Header */}
				<View className="flex flex-row items-center justify-between px-5 py-4 border-b border-black-100/10">
					<TouchableOpacity
						onPress={onClose}
						className="p-1.5 rounded-full bg-primary-100"
					>
						<Ionicons name="close" size={22} color="#191D31" />
					</TouchableOpacity>
					<Text className="text-lg font-rubik-bold text-black-300">
						Filters
					</Text>
					<TouchableOpacity onPress={handleReset}>
						<Text className="text-sm font-rubik-medium text-primary-300">
							Reset
						</Text>
					</TouchableOpacity>
				</View>

				<ScrollView
					showsVerticalScrollIndicator={false}
					contentContainerClassName="px-5 pb-28 pt-5"
				>
					{/* Sort */}
					<View>
						<Text className="text-xs font-rubik-bold uppercase tracking-wider text-black-200">
							Sort
						</Text>
						<View className="mt-2.5 gap-2">
							{SORT_OPTIONS.map((option) => {
								const selected = draft.sort === option.value;
								return (
									<TouchableOpacity
										key={option.value}
										onPress={() =>
											setDraft((prev) => ({ ...prev, sort: option.value }))
										}
										className={`flex flex-row items-center justify-between px-4 py-3 rounded-xl border ${
											selected
												? 'border-primary-300 bg-primary-100'
												: 'border-black-100/15 bg-white'
										}`}
									>
										<Text
											className={`text-sm ${
												selected
													? 'font-rubik-bold text-primary-300'
													: 'font-rubik text-black-300'
											}`}
										>
											{option.label}
										</Text>
										<Ionicons
											name={
												selected ? 'radio-button-on' : 'radio-button-off'
											}
											size={20}
											color={selected ? '#0061FF' : '#8C8E98'}
										/>
									</TouchableOpacity>
								);
							})}
						</View>
					</View>

					{/* Item Condition */}
					<CheckboxSection
						title="Item Condition"
						options={conditionOptions}
						selected={draft.conditions}
						onChange={(conditions) =>
							setDraft((prev) => ({ ...prev, conditions }))
						}
						emptyHint="No conditions available yet."
						isLoading={isFacetLoading}
						isError={isFacetError}
						onRetry={handleRetryProducts}
					/>

					{/* Price */}
					<View className="mt-6">
						<Text className="text-xs font-rubik-bold uppercase tracking-wider text-black-200">
							Price
						</Text>
						<View className="mt-2.5 flex flex-row items-center gap-3">
							<TextInput
								value={draft.minPrice}
								onChangeText={(minPrice) =>
									setDraft((prev) => ({ ...prev, minPrice }))
								}
								placeholder="Min"
								keyboardType="numeric"
								className="flex-1 rounded-xl border border-black-100/15 bg-white px-4 py-3 text-sm font-rubik text-black-300"
							/>
							<Text className="text-black-100 font-rubik">—</Text>
							<TextInput
								value={draft.maxPrice}
								onChangeText={(maxPrice) =>
									setDraft((prev) => ({ ...prev, maxPrice }))
								}
								placeholder="Max"
								keyboardType="numeric"
								className="flex-1 rounded-xl border border-black-100/15 bg-white px-4 py-3 text-sm font-rubik text-black-300"
							/>
						</View>
					</View>

					{/* Category */}
					<CheckboxSection
						title="Category"
						options={categoryOptions}
						selected={draft.categories}
						onChange={(categories) =>
							setDraft((prev) => ({ ...prev, categories }))
						}
						emptyHint="No categories available yet."
						isLoading={isFacetLoading}
						isError={isFacetError}
						onRetry={handleRetryProducts}
					/>

					{/* Brand */}
					<CheckboxSection
						title="Brand"
						options={brandOptions}
						selected={draft.brands}
						onChange={(brands) => setDraft((prev) => ({ ...prev, brands }))}
						emptyHint="No brands available yet."
						isLoading={isFacetLoading}
						isError={isFacetError}
						onRetry={handleRetryProducts}
					/>
				</ScrollView>

				{/* Sticky Footer */}
				<View className="absolute bottom-0 inset-x-0 bg-white border-t border-black-100/10 px-5 py-4">
					<TouchableOpacity
						onPress={handleApply}
						className="w-full bg-primary-300 py-3.5 rounded-xl items-center justify-center"
					>
						<Text className="text-white text-base font-rubik-bold">Apply</Text>
					</TouchableOpacity>
				</View>
			</SafeAreaView>
		</Modal>
	);
};

export default ProductFilterModal;
