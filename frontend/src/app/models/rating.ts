export type RatingModel = {
    id: number,
    email: string,
    stars: number,
    is_event: boolean,          // we use one rating model for events and locations.
    event_location_id: number,  // this is a event or a location id, dependent on is_event-flag above
    anonym: boolean             // not used yet, but nice if you want to add functionality with displaying who rated
};