export type User = {
    first_name: string,
    last_name: string,
    street: string,
    house_number: string,
    postal_number: number,
    city: string,
    email: string,
    password: string,
    password_again?: string
}

export const UserError = {
    first_name: 'error',
    last_name: 'error',
    street: 'error',
    house_number: 'error',
    postal_number: 0,
    city: 'error',
    email: 'error',
    password: 'error'
};