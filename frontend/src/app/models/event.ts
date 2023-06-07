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
};

export const EventError = {
    id: -1,
    title: 'error',
    start_date: 'error',
    end_date: 'error',
    location: 'error',
    picture: 'Error!.png',
    price: -1,
    description: 'error',
    description_html: '<b> error </b>'
};