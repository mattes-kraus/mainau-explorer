export type AboutUsModel = {
    first_name: string,
    last_name: string,
    semester: number,
    course: string,
    email: string
};

export const AboutUsError = {
    first_name: '',
    last_name: '',
    semester: -1,
    course: '',
    email: ''
};