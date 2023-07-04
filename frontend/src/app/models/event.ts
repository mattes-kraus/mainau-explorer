export type EventModel = {
    id: number,
    title: string,
    start_date: string,
    end_date: string,
    location: string,
    picture: string,
    price: number,
    description: string,
    description_html: string,
    stars: number,
};

export const EventError = {
    id: -1,
    title: '',
    start_date: '',
    end_date: '',
    location: '',
    picture: '',
    price: -1,
    description: '',
    description_html: '',
    stars: 0,
};