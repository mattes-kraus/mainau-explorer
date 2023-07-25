export type CommentModel = {
    id: number,
    email: string,
    comment: string,
    is_event: boolean,
    event_location_id: number,
    anonym: boolean,
    in_reply_to: number,
    date: Date,
    commenter_name: string
};