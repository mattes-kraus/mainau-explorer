import { LocationsModel } from './locations';

export type EventModel = {
    id: number,
    title: string,
    start_date: string,
    end_date: string,
    location: string,
    picture: string,
    price: number,
    description: string,
    description_html: string
}
