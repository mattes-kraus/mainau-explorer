import { Session, SessionAttributes } from '../src/models/session';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';



describe('Session Authentification', () => {
    beforeEach(() => {
        // setup mock data or test environment before each test here
    });

    it('should generate a new session ID and store it in the database if a valid session does not exist', async () => {
        // Arrange
        const email = 'test@example.com';
        spyOn(Session, 'count').and.returnValue(Promise.resolve(0)); // Mock the count method to return 0
        spyOn<typeof Session, any>(Session, 'create').and.callFake((data: any) => {
            // Mock the create method to return the provided data with a session_id
            return Promise.resolve({
                session_id: 'fake_session_id',
                email: data.email,
                start_date: new Date(),
            });
        });

        // Act
        const s = new Session();
        const result = await s.generateNewSessionID(email);

        // Assert
        expect(result).toBeTruthy(); // Ensure a valid result is returned
        expect(Session.count).toHaveBeenCalledWith({ where: { email: email.toLowerCase() } }); // Ensure the count method is called with the correct parameters
        expect(Session.create).toHaveBeenCalled(); // Ensure the create method is called
    });

    it('should delete the old session and generate a new session ID if a valid session already exists', async () => {
        // Arrange
        const email = 'test@example.com';
        spyOn(Session, 'count').and.returnValue(Promise.resolve(1)); // Mock the count method to return 1
        // Setup: Mock the deleteSessionID method to return a resolved Promise
        const deleteSpy = spyOn<typeof Session, any>(Session, 'deleteSessionID').and.callFake(async (email: string) => {
            // Provide a custom implementation to simulate successful deletion
            return Promise.resolve(true);
        });

        const createSpy = spyOn<typeof Session, any>(Session, 'create').and.callFake((values: any) => {
            // Mock the create method to return the provided data with a session_id
            return Promise.resolve({
                session_id: 'fake_session_id',
                email: values.email,
                start_date: new Date(),
                end_date: new Date(),
            });
        });

        // Act
        const s = new Session();
        const result = await s.generateNewSessionID(email);

        // Assert
        expect(result).toBeTruthy(); // Ensure a valid result is returned
        expect(Session.count).toHaveBeenCalledWith({ where: { email: email.toLowerCase() } }); // Ensure the count method is called with the correct parameters
        expect(s.deleteSessionID).toHaveBeenCalledWith(email.toLowerCase()); // Ensure the deleteSessionID method is called with the correct email
        expect(createSpy).toHaveBeenCalled(); // Ensure the create method is called
        expect(deleteSpy).toHaveBeenCalled();
    });

    it('should return null if no email is provided', async () => {
        // Arrange
        const email = '';

        // Act
        const s = new Session();
        const result = await s.generateNewSessionID(email);

        // Assert
        expect(result).toBeNull();
    });

});


describe('deleteSessionID', () => {
    beforeEach(() => {
        // setup mock data or test environment before each test here
    });

    it('should return false when an invalid email is provided', async () => {
        const s = new Session();
        const result = await s.deleteSessionID('');
        expect(result).toBe(false);
    });

    it('should return false when the session does not exist', async () => {
        spyOn(Session, 'count').and.returnValue(Promise.resolve(0));

        const session = new Session();
        const result = await session.deleteSessionID('test@example.com');
        expect(result).toBe(false);
    });

    it('should delete the session when it exists and return true', async () => {
        const createSpy = spyOn<typeof Session, any>(Session, 'create').and.callFake((values: any) => {
            // mock
            return Promise.resolve({
                session_id: 'fake_session_id',
                email: 'test@example.com',
                start_date: new Date(),
                end_date: new Date(),
            });
        });

        // Mock the count method to return 1
        spyOn(Session, 'count').and.returnValue(Promise.resolve(1));

        // Mock the destroy method
        spyOn(Session, 'destroy').and.returnValue(Promise.resolve(1));

        const session = new Session();
        const result = await session.deleteSessionID('test@example.com');
        expect(result).toBe(true);
    });

    describe('validateSessionID', () => {
        afterEach(() => {
        });

        it('should return false for invalid email', async () => {
            const email = '';
            const session_id = 'valid_session_id';
            const s = new Session();
            const result = await s.validateSessionID(email, session_id);

            expect(result).toBe(false);
        });

        it('should return false when no session exists for the user', async () => {
            const email = 'test@example.com';
            const session_id = 'valid_session_id';

            spyOn(Session, 'count').and.returnValue(Promise.resolve(0));
            const s = new Session();
            const result = await s.validateSessionID(email, session_id);

            expect(Session.count).toHaveBeenCalledWith({
                where: {
                    [Op.and]: [{ email: email.toLowerCase() }, { session_id: session_id }],
                },
            });
            expect(result).toBe(false);
        });

        it('should return true when a valid session exists for the user', async () => {
            const email = 'test@example.com';
            const session_id = 'valid_session_id';

            // Mock the count method to return 1
            spyOn(Session, 'count').and.returnValue(Promise.resolve(1));
            const s = new Session();
            const result = await s.validateSessionID(email, session_id);

            expect(Session.count).toHaveBeenCalledWith({
                where: {
                    [Op.and]: [{ email: email.toLowerCase() }, { session_id: session_id }],
                },
            });
            expect(result).toBe(true);
        });

        // it('should handle errors and return false', async () => {
        //     const email = 'test@example.com';
        //     const session_id = 'valid_session_id';
            
        //     // throw error
        //     spyOn(Session, 'count').and.throwError('Database error');
        //     const s = new Session();
        //     const result = await s.validateSessionID(email, session_id);

        //     expect(Session.count).toHaveBeenCalledWith({
        //         where: {
        //             [Op.and]: [{ email: email.toLowerCase() }, { session_id: session_id }],
        //         },
        //     });
        //     expect(result).toBe(false);
        // });
    });

});

