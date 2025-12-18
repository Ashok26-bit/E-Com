// Authentication and user management using localStorage

const USERS_STORAGE_KEY = 'shopEase_users';
const CURRENT_USER_KEY = 'shopEase_currentUser';

// Initialize default users if needed
function initializeUsers() {
    const users = loadUsers();
    if (users.length === 0) {
        // No default users - start fresh
        saveUsersToStorage([]);
    }
}

// Load users from localStorage
function loadUsers() {
    try {
        const usersJSON = localStorage.getItem(USERS_STORAGE_KEY);
        return usersJSON ? JSON.parse(usersJSON) : [];
    } catch (error) {
        console.error('Failed to parse users from localStorage', error);
        return [];
    }
}

// Save users to localStorage
function saveUsersToStorage(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

// Register new user
function registerUser(userData) {
    const users = loadUsers();
    
    // Check if email already exists
    if (users.find(u => u.email === userData.email)) {
        return { success: false, message: 'Email already registered' };
    }

    // Create new user
    const newUser = {
        id: Date.now().toString(),
        fullName: userData.fullName,
        email: userData.email,
        password: userData.password, // In production, this should be hashed
        phone: userData.phone || '',
        address: userData.address || '',
        city: userData.city || '',
        zipCode: userData.zipCode || '',
        registeredAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsersToStorage(users);
    
    return { success: true, user: newUser };
}

// Login user
function loginUser(email, password) {
    const users = loadUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Store current user (without password)
        const { password: _, ...userWithoutPassword } = user;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));
        return { success: true, user: userWithoutPassword };
    }
    
    return { success: false, message: 'Invalid email or password' };
}

// Logout user
function logoutUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}

// Get current logged-in user
function getCurrentUser() {
    try {
        const userJSON = localStorage.getItem(CURRENT_USER_KEY);
        return userJSON ? JSON.parse(userJSON) : null;
    } catch (error) {
        console.error('Failed to parse current user', error);
        return null;
    }
}

// Check if user is logged in
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Update user profile
function updateUserProfile(userId, userData) {
    const users = loadUsers();
    const index = users.findIndex(u => u.id === userId);
    
    if (index === -1) {
        return { success: false, message: 'User not found' };
    }

    // Update user data (keep password if not provided)
    users[index] = {
        ...users[index],
        fullName: userData.fullName || users[index].fullName,
        phone: userData.phone || users[index].phone,
        address: userData.address || users[index].address,
        city: userData.city || users[index].city,
        zipCode: userData.zipCode || users[index].zipCode
    };

    saveUsersToStorage(users);
    
    // Update current user if it's the same user
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
        const { password: _, ...userWithoutPassword } = users[index];
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));
    }

    return { success: true, user: users[index] };
}

// Initialize users on load
initializeUsers();



