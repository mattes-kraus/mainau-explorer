export type TicketModel = {
    picture: string,
    event_id: number,
    title: string,
    start_date: string,
    end_date: string,
    id: number,
    num_adult: number,
    num_senior: number,
    num_child: number,
    num_infant: number,
    num_reduced: number
}

export const TicketError = {
    picture: '',
    event_id: -1,
    title: '',
    start_date: '',
    end_date: '',
    id: -1,
    num_adult: -1,
    num_senior: -1,
    num_child: -1,
    num_infant: -1,
    num_reduced: -1
};