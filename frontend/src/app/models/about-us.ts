export type AboutUs = {
    first_name: string,
    last_name: string,
    semester: number,
    course: string,
    email: string
};

export const AboutUsError = {
    first_name: 'Error!',
    last_name: 'Error!',
    semester: -1,
    course: 'Error!',
    email: 'Error!'
};