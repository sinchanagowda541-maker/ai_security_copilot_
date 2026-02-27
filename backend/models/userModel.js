// User data model - simulates database/storage
class UserModel {
    constructor() {
        // In production, this would be a database
        this.users = [
            {
                id: 1,
                email: 'admin@security.com',
                password: 'admin123', // In production, this would be hashed
                name: 'Admin User',
                role: 'admin',
                createdAt: new Date()
            }
        ];
        this.sessions = {}; // token -> userId mapping
    }

    findByEmail(email) {
        return this.users.find(user => user.email === email);
    }

    findById(id) {
        return this.users.find(user => user.id === id);
    }

    create(userData) {
        const newUser = {
            id: this.users.length + 1,
            email: userData.email,
            password: userData.password, // In production, hash this
            name: userData.name,
            role: 'user',
            createdAt: new Date()
        };
        this.users.push(newUser);
        return newUser;
    }

    createSession(userId, token) {
        this.sessions[token] = userId;
        return token;
    }

    getSession(token) {
        return this.sessions[token];
    }

    deleteSession(token) {
        delete this.sessions[token];
    }

    validatePassword(user, password) {
        return user.password === password;
    }
}

module.exports = new UserModel();
