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
    name: 'error',
    picture: 'Error!.png',
    coordinates_lat: -1,
    coordinates_lng: -1,
    description: 'error',
    description_html: '<b> error </b>'
};