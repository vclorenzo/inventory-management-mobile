export interface User {
	$id: string;
	name: string;
	avatar: string;
}

export interface Agent {
	$id: string;
	name: string;
	email: string;
	avatar: string;
}

export interface Review {
	$id: string;
	name: string;
	avatar: string;
	review: string;
	rating: number;
	$createdAt: string;
}

export interface GalleryImage {
	$id: string;
	image: string;
}

export interface Property {
	$id: string;
	$createdAt: string;
	name: string;
	type: string;
	description: string;
	address: string;
	geolocation: string;
	price: number;
	area: number;
	bedrooms: number;
	bathrooms: number;
	rating: number;
	facilities: string[];
	image: string;
	agent: Agent;
	reviews: Review[];
	gallery: GalleryImage[];
}
