export const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

export const getInitials = (name) => {
    if (!name) return "";

    const words = name.trim().split(/\s+/);
    let initials = "";

    for (let i = 0; i < Math.min(words.length, 2); i++) {
        if (words[i]) {
            initials += words[i][0];
        }
    }

    return initials.toUpperCase();
}