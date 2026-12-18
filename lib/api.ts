import { mockProperties, mockUser } from './mock-data';
import { User } from './types';

let currentUser: User | null = null;

export async function login() {
	currentUser = mockUser;
	return true;
}

export async function logout() {
	currentUser = null;
	return true;
}

export async function getCurrentUser() {
	return currentUser;
}

export async function getLatestProperties() {
	return [...mockProperties]
		.sort((a, b) => a.$createdAt.localeCompare(b.$createdAt))
		.slice(0, 5);
}

export async function getProperties({
	filter,
	query,
	limit,
}: {
	filter: string;
	query: string;
	limit?: number;
}) {
	const normalizedQuery = (query ?? '').trim().toLowerCase();

	let results = [...mockProperties].sort((a, b) =>
		b.$createdAt.localeCompare(a.$createdAt)
	);

	if (filter && filter !== 'All') {
		results = results.filter((property) => property.type === filter);
	}

	if (normalizedQuery) {
		results = results.filter((property) =>
			[property.name, property.address, property.type].some((value) =>
				value.toLowerCase().includes(normalizedQuery)
			)
		);
	}

	if (limit) {
		results = results.slice(0, limit);
	}

	return results;
}

export async function getPropertyById({ id }: { id: string }) {
	const property = mockProperties.find((item) => item.$id === id);
	return property ?? null;
}
