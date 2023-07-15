export type EventModel = {
    id: number,
    title: string,
    start_date: Date,
    end_date: Date,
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
    start_date: new Date(),
    end_date: new Date(),
    location: '',
    picture: '',
    price: -1,
    description: '',
    description_html: '',
    stars: 0,
};