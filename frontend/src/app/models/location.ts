export type LocationModel = {
    id: number,
    name: string,
    picture: string,
    coordinates_lat: number,
    coordinates_lng: number,
    description: string,
    description_html: string
};

export const LocationError = {
    id: -1,
    name: '',
    picture: '',
    coordinates_lat: -1,
    coordinates_lng: -1,
    description: '',
    description_html: ''
};