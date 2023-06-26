export type UserModel = {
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
    first_name: '',
    last_name: '',
    street: '',
    house_number: '',
    postal_number: -1,
    city: '',
    email: '',
    password: ''
};